import type { PickupPointType } from '@/api/types'

const TYPE_LABELS: Record<PickupPointType, string> = {
  LOCKER: 'Csomagautomata',
  POST_OFFICE: 'Postai pont',
  SHOP: 'Csomagpont',
}

export function pickupPointTypeLabel(type: PickupPointType | null): string {
  return type ? TYPE_LABELS[type] : 'Átvételi pont'
}

export const TYPE_COLORS: Record<PickupPointType, string> = {
  LOCKER: '#2563eb',
  POST_OFFICE: '#d97706',
  SHOP: '#059669',
}

export function typeColor(type: PickupPointType | null): string {
  return type ? TYPE_COLORS[type] : '#6b7280'
}
