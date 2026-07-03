# Nagy mennyiségű adat szinkronizációjának tervezése

A feladat: "Egy rendszerben több futárszolgáltató átvételi pontjait kell szinkronizálni egy külső
API-ból a saját adatbázisunkba. Egy szolgáltató akár több százezer átvételi ponttal is
rendelkezhet."

## Architektúra

Négy réteget választunk szét (ütemezés, vezérlés, letöltés, betöltés), és queue-kon
keresztül kommunikálnak, hogy külön skálázhatók legyenek.

```mermaid
flowchart LR
    CRON[Scheduler] --> ORCH[Orchestrator + SyncRun]
    ORCH --> QP[pages queue] --> FETCH[Fetch worker]
    FETCH --> QW[writes queue] --> UPSERT[Upsert worker]
    UPSERT --> STAGE[(staging)] --> DB[(pickup_points)]
    API[Külső API] <--> FETCH
```

A queue-réteg Redis + Horizon, felhőben inkább SQS; a jobok mindkettőn ugyanazok. A
letöltés és az írás külön queue-t kap, mert a kettő terhelése nem egyforma: a letöltést
az API rate-limitje fogja vissza, az írást a DB, így külön workert és külön konkurenciát
lehet rájuk állítani. Providerenként is szét kell választani a forgalmat (külön queue
vagy rate-limiter kulcs), különben egy lassuló szolgáltató befolyásolhatja a többit.

## Folyamatvezérlés

A folyamat magja egy `SyncRun` rekord: ez tartja egyetlen futás állapotát (provider,
indulás, hol tart, státusz), illetve kezeli, ha egy worker közben beakad, megáll. A vezérlés két
lépcsős, Laravel job batch-ekkel (`Bus::batch()`). Az orchestrator előbb felderíti az
oldalak számát, majd oldalanként egy `FetchPage` jobot rak egy batch-be; a batch
`then()` callbackje zárja le a futást, amikor minden oldal kész.

A lényeg, hogy nincs egyetlen óriás job, ami végigiterál mindenen. Minden oldal külön,
rövid, újrapróbálható job, így egy processz sosem fut sokáig, a párhuzamosság meg a
workerek számával nő. Ha az írási oldal nem bírja a tempót, azt a `writes` queue
hosszán látjuk, erre skáláz a Horizon (SQS-nél a worker-autoscaling). A
`withoutOverlapping()` gondoskodik róla, hogy egy
providerre egyszerre csak egy futás menjen: teljes szinkron ritkán (éjszaka), a gyakori
frissítés meg delta szinkronnal.

## A nagy adatmennyiség

A cél, hogy sose legyen 300 ezer elem egyszerre a memóriában. Letöltésnél kurzoros
lapozást használunk (nagy adatnál stabilabb, mint az offset/limit), oldalanként néhány
száz elemmel, és az API válaszát streamelve dolgozzuk fel, nem `json_decode`-oljuk
egyben.

Az írás batchelt upserttel megy, 500-as kötegekben - egy `INSERT ... ON CONFLICT DO
UPDATE` több száz sorra nagyságrenddel olcsóbb, mint soronként. Két dolog számít sokat:

- **Staging tábla, aztán élesítés.** A friss adat előbb staging táblába kerül, és csak a
  futás végén kerül át élesbe, egy tranzakcióban. Innen jön az atomicitás: az olvasó
  vagy a teljes régi, vagy a teljes új állapotot látja, félkészet soha.
- **Csak a valódi változást írjuk.** Pontonként tárolunk egy tartalom-hasht; ha nem
  változott, kihagyjuk az írást. Nagy szinkronnál ez rengeteget spórol, mert a pontok
  többsége napról napra ugyanaz.

## Idempotencia

A cél az, hogy bármelyik job újrafuttatható legyen anélkül, hogy már feldolgozott, kész státuszra
jelentett rekordok újra feldolgozásra kerülnének.
A pontot a `(provider, external_id)` páros azonosítja, nem pedig az auto-increment ID, és az írás
upsert, tehát egy oldal első és tizedik feldolgozása is ugyanoda kerül "beszúrásra". A `FetchPage`
job kulcsa `run_id + cursor`; ha egy üzenet duplán jön (SQS-nél az "at least once" miatt
ez menni fog), az ugyanarra a helyre ír. Ahol a dupla futás mégis drága, ott
`ShouldBeUnique` jobbal vagy egy `processed_pages` táblával zárjuk ki.

Elosztott rendszerben az "exactly once feldolgozás" amúgy is inkább illúzió; a reálisan
elérhető cél az "at least once kézbesítés + idempotens feldolgozás", és a gyakorlatban
ez ugyanazt a garanciát adja, sokkal kevesebb fájdalommal.

## Hibakezelés és félbeszakadás

Az átmeneti hibákat (timeout, 429, 5xx, deadlock) retryvel kezeljük, exponenciális
backoff-al és jitterrel. 429-nél inkább proaktívan előzzük meg: egy `RateLimited`
middleware providerenkénti kulccsal megvárja a slotot, mert jobb várni, mint hibázni és
újrapróbálni. Amit a retry sem old meg (poison message), az a dead-letter queue-ba megy
riasztással; a batch `allowFailures()` módban fut, szóval egy hibás oldal nem viszi el az
egész futást.

A haladás a `SyncRun`-ban és oldal-szinten él
(`processed_pages`), nem a workerben: ha a futás bárhol megszakad, újrainduláskor csak a
hiányzó oldalakat ütemezzük újra. Egy watchdog figyeli a túl régóta futó `running` futásokat, és
vagy folytatja, vagy meghibásodottnak jelöli. És mivel az éles adatot csak a legvégén,
atomikusan cseréljük, egy félbeszakadt futás soha nem hagy félig álló adatot a
`pickup_points` táblában - a rossz futás staging-adata egyszerűen eldobható.

Törlés: ha egy pont eltűnik az upstreamből, nem töröljük azonnal, hanem a
friss futásban nem látott pontokat `deleted_at`-tel jelöljük. Így egy hiányos API-válasz
nem töröl le véletlenül több ezret. Ha egy futás a pontok szokatlanul nagy hányadát törölné,
inkább leáll és riaszt.
