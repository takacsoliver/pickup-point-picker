import type { OpeningHour } from '@/api/types'
import { buildWeekSchedule } from '@/lib/openingHours'
import styles from './OpeningHoursList.module.css'

interface OpeningHoursListProps {
  openingHours: OpeningHour[]
  todayIndex: number
}

const JS_TO_WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5]

export function OpeningHoursList({ openingHours, todayIndex }: OpeningHoursListProps) {
  const schedule = buildWeekSchedule(openingHours)
  const todayRow = JS_TO_WEEK_ORDER[todayIndex]

  if (openingHours.length === 0) {
    return <p className={styles.empty}>Nyitvatartás nincs megadva.</p>
  }

  return (
    <dl className={styles.list}>
      {schedule.map((row, index) => (
        <div key={row.day} className={`${styles.row} ${index === todayRow ? styles.today : ''}`}>
          <dt className={styles.day}>{row.label}</dt>
          <dd className={styles.hours}>
            {row.isClosed ? <span className={styles.closed}>Zárva</span> : row.intervals.join(', ')}
          </dd>
        </div>
      ))}
    </dl>
  )
}
