# Csomagpont-kereső

React + TypeScript komponens, amivel a felhasználó térképen kereshet és választhat
átvételi pontot a Delivery Gateway publikus GraphQL API-jából. Ez a próbafeladat 2. feladata; az 1. feladat (szinkronizációs terv) a
[docs/1-szinkronizacio-terv.md](docs/1-szinkronizacio-terv.md) fájlban van.

## Futtatás

Környezeti változók (mindkét módhoz kell):

```bash
cp .env.example .env
```

A `.env.example` már tartalmazza a feladatban kapott endpoint-ot és session ID-t, ezért
módosításra nincs szükség.

**Fejlesztői szerver** (Vite, hot reloaddal):

```bash
npm install
npm run dev
```

A http://localhost:3000 címen indul. A 3000-es port a feladatban engedélyezett referrer
(`localhost:3000`) miatt alapértelmezett; az API CORS-a viszont nem korlátoz, így a Docker-mód
(`:8080`) is működik.

**Vagy Dockerrel** (production build nginx mögött):

```bash
docker compose up --build
```

A http://localhost:8080 címen indul.

Az első betöltés 10-15 mp is lehet a Beta API sebességétől függően.

## Technológiák

Vite + React + TypeScript. Térkép: Leaflet / react-leaflet (kulcs nélkül, OSM
csempékkel). Az API egy tág területre akár 100k+ pontot is visszaadna, ezért mindig
csak a látható térképterületre kérünk le a GraphQL `boundingBox` szűrőjével, a
markereket pedig **Superclusterrel** klaszterezzük, hogy a DOM ne teljen meg. Az
adatlekérést a **TanStack Query** (+ graphql-request) intézi - ettől van cache,
kérés-megszakítás a térkép mozgatásakor, és betöltés/hiba állapot. Geokódolás: OSM Nominatim.

A GraphQL-lekérdezések típusai a sémából generáltak (**graphql-codegen**): az operációk
a `src/api/operations.graphql`-ben vannak, a típusok és a typed document-ök a
`src/api/generated/`-ben. A séma lokálisan tárolt (`schema.graphql`), így a generálás
nem függ a beta API-tól. Regenerálás: `npm run codegen` (séma frissítése:
`npm run codegen:schema`).
