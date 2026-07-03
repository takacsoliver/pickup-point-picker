import type { OpeningHour, OpeningTime, WeekDay } from '@/api/types'

export const WEEK_ORDER: WeekDay[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]

const DAY_LABELS: Record<WeekDay, string> = {
  MONDAY: 'Hétfő',
  TUESDAY: 'Kedd',
  WEDNESDAY: 'Szerda',
  THURSDAY: 'Csütörtök',
  FRIDAY: 'Péntek',
  SATURDAY: 'Szombat',
  SUNDAY: 'Vasárnap',
}

export function dayLabel(day: WeekDay): string {
  return DAY_LABELS[day]
}

export function formatTime({ hour, minute }: OpeningTime): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

export interface DaySchedule {
  day: WeekDay
  label: string
  intervals: string[]
  isClosed: boolean
}

const isTwentyFourHours = (h: OpeningHour): boolean =>
  h.start.hour === 0 && h.start.minute === 0 && h.end.hour === 24 && h.end.minute === 0

export function buildWeekSchedule(openingHours: OpeningHour[]): DaySchedule[] {
  const byDay = new Map<WeekDay, OpeningHour[]>()
  for (const entry of openingHours) {
    const list = byDay.get(entry.day) ?? []
    list.push(entry)
    byDay.set(entry.day, list)
  }

  return WEEK_ORDER.map((day) => {
    const entries = (byDay.get(day) ?? []).sort(
      (a, b) => a.start.hour * 60 + a.start.minute - (b.start.hour * 60 + b.start.minute),
    )
    const intervals = entries.map((entry) =>
      isTwentyFourHours(entry) ? '0-24 óra' : `${formatTime(entry.start)}-${formatTime(entry.end)}`,
    )
    return { day, label: DAY_LABELS[day], intervals, isClosed: intervals.length === 0 }
  })
}
