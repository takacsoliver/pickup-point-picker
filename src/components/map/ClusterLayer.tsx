import { useMemo } from 'react'
import { Marker } from 'react-leaflet'
import { useMap } from 'react-leaflet'
import type { BoundingBox, PickupPointMarker } from '@/api/types'
import { isCluster, useSupercluster, type BBox } from '@/hooks/useSupercluster'
import { createClusterIcon, createMarkerIcon } from './icons'

interface ClusterLayerProps {
  markers: PickupPointMarker[]
  box: BoundingBox | null
  zoom: number
  selectedId: string | null
  activeId: string | null
  onMarkerClick: (marker: PickupPointMarker) => void
}

export function ClusterLayer({
  markers,
  box,
  zoom,
  selectedId,
  activeId,
  onMarkerClick,
}: ClusterLayerProps) {
  const map = useMap()
  const bbox = useMemo<BBox | null>(
    () => (box ? [box.west, box.south, box.east, box.north] : null),
    [box],
  )
  const { clusters, getExpansionZoom } = useSupercluster(markers, bbox, zoom)

  return (
    <>
      {clusters.map((feature) => {
        const [lng = 0, lat = 0] = feature.geometry.coordinates

        if (isCluster(feature)) {
          const count = feature.properties.point_count
          return (
            <Marker
              key={`cluster-${feature.id}`}
              position={[lat, lng]}
              icon={createClusterIcon(count)}
              eventHandlers={{
                click: () => {
                  const target = Math.max(getExpansionZoom(feature.id as number), zoom + 1)
                  map.flyTo([lat, lng], target, { duration: 0.5 })
                },
              }}
            />
          )
        }

        const marker = feature.properties.marker
        const isHighlighted = marker.id === selectedId || marker.id === activeId
        return (
          <Marker
            key={marker.id}
            position={[lat, lng]}
            icon={createMarkerIcon(marker.type, isHighlighted)}
            zIndexOffset={isHighlighted ? 1000 : 0}
            keyboard={false}
            eventHandlers={{ click: () => onMarkerClick(marker) }}
          />
        )
      })}
    </>
  )
}
