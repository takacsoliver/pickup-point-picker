import { config } from '@/config'
import { ApiError } from './client'

export interface GeocodeResult {
  id: string
  label: string
  latitude: number
  longitude: number
  boundingBox: [number, number, number, number] | null
}

interface NominatimItem {
  place_id: number
  display_name: string
  lat: string
  lon: string
  boundingbox?: [string, string, string, string]
}

export async function geocode(query: string, signal?: AbortSignal): Promise<GeocodeResult[]> {
  const trimmed = query.trim()
  if (trimmed.length < 3) return []

  const url = new URL(config.nominatimEndpoint)
  url.searchParams.set('q', trimmed)
  url.searchParams.set('format', 'jsonv2')
  url.searchParams.set('addressdetails', '0')
  url.searchParams.set('limit', '5')

  let response: Response
  try {
    response = await fetch(url, {
      signal: signal ?? null,
      headers: { Accept: 'application/json' },
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError('A geokódoló szolgáltatás nem elérhető.', error)
  }

  if (!response.ok) {
    throw new ApiError(`A geokódoló hibát adott (HTTP ${response.status}).`)
  }

  const items = (await response.json()) as NominatimItem[]
  return items.map((item) => ({
    id: String(item.place_id),
    label: item.display_name,
    latitude: Number(item.lat),
    longitude: Number(item.lon),
    boundingBox: item.boundingbox
      ? [
          Number(item.boundingbox[0]),
          Number(item.boundingbox[1]),
          Number(item.boundingbox[2]),
          Number(item.boundingbox[3]),
        ]
      : null,
  }))
}
