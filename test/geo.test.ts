import { describe, expect, it } from 'vitest'
import type { LatLngBounds } from 'leaflet'
import type { BoundingBox } from '@/api/types'
import { boundsToBox, boxesRoughlyEqual, boxKey } from '@/lib/geo'

const box = (s: number, w: number, n: number, e: number): BoundingBox => ({
  south: s,
  west: w,
  north: n,
  east: e,
})

describe('boundsToBox', () => {
  it('maps Leaflet bounds corners to a boundingBox', () => {
    // minimál stub két példa koordinátával
    const bounds = {
      getSouthWest: () => ({ lat: 47.1, lng: 18.9 }),
      getNorthEast: () => ({ lat: 47.6, lng: 19.3 }),
    } as unknown as LatLngBounds

    expect(boundsToBox(bounds)).toEqual(box(47.1, 18.9, 47.6, 19.3))
  })
})

describe('boxKey', () => {
  it('rounds to four decimals for stable cache keys', () => {
    expect(boxKey(box(47.123456, 19.123456, 47.5, 19.5))).toBe('47.1235,19.1235,47.5000,19.5000')
  })
})

describe('boxesRoughlyEqual', () => {
  it('treats sub-4-decimal differences as equal (ignores marginal panning)', () => {
    expect(
      boxesRoughlyEqual(box(47.10001, 19.0, 47.5, 19.5), box(47.10002, 19.0, 47.5, 19.5)),
    ).toBe(true)
  })

  it('detects a real viewport move', () => {
    expect(boxesRoughlyEqual(box(47.1, 19.0, 47.5, 19.5), box(48.1, 19.0, 47.5, 19.5))).toBe(false)
  })

  it('handles null viewports', () => {
    expect(boxesRoughlyEqual(null, null)).toBe(true)
    expect(boxesRoughlyEqual(null, box(1, 2, 3, 4))).toBe(false)
  })
})
