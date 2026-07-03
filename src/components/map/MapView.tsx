import { useRef, useState } from 'react'
import { MapContainer, TileLayer } from 'react-leaflet'
import type { GeocodeResult } from '@/api/geocode'
import type { BoundingBox, PickupPointMarker } from '@/api/types'
import { DEFAULT_CENTER, DEFAULT_ZOOM } from '@/config'
import { ErrorState } from '@/components/ui/ErrorState'
import { ClusterLayer } from './ClusterLayer'
import { MapBridge } from './MapBridge'
import styles from './MapView.module.css'
import 'leaflet/dist/leaflet.css'
import './markers.css'

interface MapViewProps {
  markers: PickupPointMarker[]
  box: BoundingBox | null
  zoom: number
  selectedId: string | null
  activeId: string | null
  flyTo: GeocodeResult | null
  onViewportChange: (box: BoundingBox, zoom: number) => void
  onMarkerClick: (marker: PickupPointMarker) => void
}

export function MapView({
  markers,
  box,
  zoom,
  selectedId,
  activeId,
  flyTo,
  onViewportChange,
  onMarkerClick,
}: MapViewProps) {
  // az OSM néha 1-1 csempére hibázik ép kapcsolat mellett is; csak tartós hibánál jelzünk
  const [tileError, setTileError] = useState(false)
  const tileErrorCount = useRef(0)

  return (
    <div className={styles.root}>
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        className={styles.map}
        zoomControl={false}
        preferCanvas
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          eventHandlers={{
            tileerror: () => {
              tileErrorCount.current += 1
              if (tileErrorCount.current >= 4) setTileError(true)
            },
            load: () => {
              tileErrorCount.current = 0
              setTileError(false)
            },
          }}
        />
        <MapBridge onViewportChange={onViewportChange} flyTo={flyTo} />
        <ClusterLayer
          markers={markers}
          box={box}
          zoom={zoom}
          selectedId={selectedId}
          activeId={activeId}
          onMarkerClick={onMarkerClick}
        />
      </MapContainer>

      {tileError ? (
        <div className={styles.tileError}>
          <ErrorState
            title="A térkép csempéi nem tölthetők be."
            description="Ellenőrizd az internetkapcsolatot. A pontok listája ettől függetlenül elérhető."
            compact
          />
        </div>
      ) : null}
    </div>
  )
}
