import L from 'leaflet'
import type { PickupPointType } from '@/api/types'
import { typeColor } from '@/lib/pickupPoint'

export function createMarkerIcon(type: PickupPointType | null, selected: boolean): L.DivIcon {
  const color = selected ? 'var(--color-primary)' : typeColor(type)
  const scale = selected ? 1.25 : 1
  const size = 30 * scale
  return L.divIcon({
    className: 'pp-marker',
    html: `
      <span class="pp-marker__pin" style="--pin-color:${color}; transform: scale(${scale});">
        <span class="pp-marker__dot"></span>
      </span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  })
}

export function createClusterIcon(count: number): L.DivIcon {
  const size = count < 25 ? 40 : count < 200 ? 48 : count < 1000 ? 56 : 64
  const label = count >= 1000 ? `${Math.round(count / 100) / 10}k` : String(count)
  return L.divIcon({
    className: 'pp-cluster',
    html: `<span class="pp-cluster__inner" style="width:${size}px;height:${size}px;">${label}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}
