import { usePickupPointDetail } from '@/hooks/usePickupPoints'
import { pickupPointTypeLabel, typeColor } from '@/lib/pickupPoint'
import { Spinner } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { OpeningHoursList } from './OpeningHoursList'
import styles from './InfoPanel.module.css'

interface InfoPanelProps {
  activeId: string
  selectedId: string | null
  onSelect: (id: string) => void
  onClose: () => void
}

export function InfoPanel({ activeId, selectedId, onSelect, onClose }: InfoPanelProps) {
  const { data, isLoading, isError, refetch } = usePickupPointDetail(activeId)
  const isSelected = selectedId === activeId

  return (
    <aside className={styles.panel} aria-label="Csomagpont adatai">
      <button type="button" className={styles.close} onClick={onClose} aria-label="Bezárás">
        ×
      </button>

      {isLoading ? (
        <div className={styles.center}>
          <Spinner label="Adatok betöltése…" />
        </div>
      ) : isError || !data ? (
        <div className={styles.center}>
          <ErrorState
            title="Nem sikerült betölteni a pont adatait."
            onRetry={() => void refetch()}
            compact
          />
        </div>
      ) : (
        <>
          <header className={styles.header}>
            <span
              className={styles.typeTag}
              style={{
                background: `color-mix(in srgb, ${typeColor(data.type)} 16%, transparent)`,
                color: typeColor(data.type),
              }}
            >
              {pickupPointTypeLabel(data.type)}
            </span>
            <h2 className={styles.name}>{data.name}</h2>
            {data.provider ? (
              <div className={styles.provider}>
                {data.provider.icon ? (
                  <img src={data.provider.icon} alt="" className={styles.providerIcon} />
                ) : null}
                <span>{data.provider.name}</span>
              </div>
            ) : null}
          </header>

          <dl className={styles.facts}>
            <div className={styles.fact}>
              <dt>Cím</dt>
              <dd>
                {data.address.addressLine1}
                {data.address.addressLine2 ? `, ${data.address.addressLine2}` : ''}
                <br />
                {data.address.postalCode} {data.address.city}
                {data.address.country ? `, ${data.address.country}` : ''}
              </dd>
            </div>
            {data.phone ? (
              <div className={styles.fact}>
                <dt>Telefon</dt>
                <dd>
                  <a href={`tel:${data.phone}`}>{data.phone}</a>
                </dd>
              </div>
            ) : null}
            <div className={styles.fact}>
              <dt>Állapot</dt>
              <dd className={styles.statusRow}>
                <span className={data.isOpen ? styles.open : styles.closed}>
                  {data.isOpen ? 'Most nyitva' : 'Zárva'}
                </span>
                {data.isOpenTwentyFourSeven ? <span className={styles.chip}>0-24</span> : null}
                {data.hasWheelchairAccess ? (
                  <span className={styles.chip}>Akadálymentes</span>
                ) : null}
              </dd>
            </div>
          </dl>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Nyitvatartás</h3>
            <OpeningHoursList openingHours={data.openingHours} todayIndex={new Date().getDay()} />
          </section>

          <div className={styles.footer}>
            <button
              type="button"
              className={`${styles.selectButton} ${isSelected ? styles.selected : ''}`}
              onClick={() => onSelect(data.id)}
              disabled={isSelected}
            >
              {isSelected ? '✓ Kiválasztva' : 'Kiválasztás'}
            </button>
          </div>
        </>
      )}
    </aside>
  )
}
