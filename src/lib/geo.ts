import type { LatLngBounds } from 'leaflet'
import type { BoundingBox } from '@/api/types'

export function boundsToBox(bounds: LatLngBounds): BoundingBox {
  const sw = bounds.getSouthWest()
  const ne = bounds.getNorthEast()
  return { south: sw.lat, west: sw.lng, north: ne.lat, east: ne.lng }
}

export function boxKey(box: BoundingBox): string {
  // 4 tizedes (~11 m), hogy a térkép apró mozgatása ne számítson új viewportnak
  const r = (n: number) => n.toFixed(4)
  return `${r(box.south)},${r(box.west)},${r(box.north)},${r(box.east)}`
}

export function boxesRoughlyEqual(a: BoundingBox | null, b: BoundingBox | null): boolean {
  if (!a || !b) return a === b
  return boxKey(a) === boxKey(b)
}
