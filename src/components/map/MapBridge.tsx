import { useEffect } from 'react'
import { useMap, useMapEvents } from 'react-leaflet'
import type { GeocodeResult } from '@/api/geocode'
import type { BoundingBox } from '@/api/types'
import { boundsToBox } from '@/lib/geo'

interface MapBridgeProps {
  onViewportChange: (box: BoundingBox, zoom: number) => void
  flyTo: GeocodeResult | null
}

export function MapBridge({ onViewportChange, flyTo }: MapBridgeProps) {
  const map = useMap()

  useEffect(() => {
    onViewportChange(boundsToBox(map.getBounds()), map.getZoom())
  }, [map, onViewportChange])

  useMapEvents({
    moveend: () => onViewportChange(boundsToBox(map.getBounds()), map.getZoom()),
    zoomend: () => onViewportChange(boundsToBox(map.getBounds()), map.getZoom()),
  })

  useEffect(() => {
    if (!flyTo) return
    if (flyTo.boundingBox) {
      const [south, north, west, east] = flyTo.boundingBox
      map.flyToBounds(
        [
          [south, west],
          [north, east],
        ],
        { maxZoom: 15, duration: 0.8 },
      )
    } else {
      map.flyTo([flyTo.latitude, flyTo.longitude], 14, { duration: 0.8 })
    }
  }, [flyTo, map])

  return null
}
