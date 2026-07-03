import { describe, expect, it } from 'vitest'
import type { OpeningHour } from '@/api/types'
import { buildWeekSchedule, formatTime, WEEK_ORDER } from '@/lib/openingHours'

const hours = (
  day: OpeningHour['day'],
  start: [number, number],
  end: [number, number],
): OpeningHour => ({
  day,
  start: { hour: start[0], minute: start[1] },
  end: { hour: end[0], minute: end[1] },
})

describe('formatTime', () => {
  it('zero-pads hours and minutes', () => {
    expect(formatTime({ hour: 9, minute: 0 })).toBe('09:00')
    expect(formatTime({ hour: 18, minute: 5 })).toBe('18:05')
  })
})

describe('buildWeekSchedule', () => {
  it('always returns all seven days in Monday-first order', () => {
    const schedule = buildWeekSchedule([hours('WEDNESDAY', [8, 0], [16, 0])])
    expect(schedule.map((row) => row.day)).toEqual(WEEK_ORDER)
  })

  it('marks days without entries as closed', () => {
    const schedule = buildWeekSchedule([hours('MONDAY', [8, 0], [16, 0])])
    const sunday = schedule.find((row) => row.day === 'SUNDAY')
    expect(sunday?.isClosed).toBe(true)
    expect(sunday?.intervals).toEqual([])
  })

  it('renders a full-day interval as "0-24 óra"', () => {
    const schedule = buildWeekSchedule([hours('MONDAY', [0, 0], [24, 0])])
    const monday = schedule.find((row) => row.day === 'MONDAY')
    expect(monday?.intervals).toEqual(['0-24 óra'])
  })

  it('keeps split opening hours as separate, time-sorted intervals', () => {
    const schedule = buildWeekSchedule([
      hours('TUESDAY', [14, 0], [18, 0]),
      hours('TUESDAY', [8, 0], [12, 0]),
    ])
    const tuesday = schedule.find((row) => row.day === 'TUESDAY')
    expect(tuesday?.intervals).toEqual(['08:00-12:00', '14:00-18:00'])
  })
})
