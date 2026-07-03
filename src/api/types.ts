export type PickupPointType = 'LOCKER' | 'POST_OFFICE' | 'SHOP'

export interface LatLng {
  latitude: number
  longitude: number
}

export interface PickupPointAddress {
  country: string
  city: string
  postalCode: string
  addressLine1: string
  addressLine2: string | null
}

export interface OpeningTime {
  hour: number
  minute: number
}

export type WeekDay =
  'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'

export interface OpeningHour {
  day: WeekDay
  start: OpeningTime
  end: OpeningTime
}

export interface Provider {
  provider: string
  name: string
  icon: string | null
}

export interface PickupPointMarker {
  id: string
  type: PickupPointType | null
  location: LatLng
}

export interface PickupPointDetail {
  id: string
  pid: number
  name: string
  type: PickupPointType | null
  isOpen: boolean
  isOpenTwentyFourSeven: boolean
  phone: string | null
  hasWheelchairAccess: boolean | null
  location: LatLng
  address: PickupPointAddress
  provider: Provider | null
  openingHours: OpeningHour[]
}

export interface BoundingBox {
  south: number
  west: number
  north: number
  east: number
}

export interface ViewportResult {
  markers: PickupPointMarker[]
  total: number
}
