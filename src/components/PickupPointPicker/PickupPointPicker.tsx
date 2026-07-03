import { useCallback, useState } from 'react'
import type { GeocodeResult } from '@/api/geocode'
import type { BoundingBox, PickupPointMarker } from '@/api/types'
import { DEFAULT_ZOOM } from '@/config'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { usePickupPointsInViewport } from '@/hooks/usePickupPoints'
import { boxesRoughlyEqual } from '@/lib/geo'
import { MapView } from '@/components/map/MapView'
import { SearchBox } from '@/components/search/SearchBox'
import { InfoPanel } from '@/components/panel/InfoPanel'
import { Spinner } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/ErrorState'
import styles from './PickupPointPicker.module.css'

export interface PickupPointPickerProps {
  onSelectionChange?: (pickupPointId: string | null) => void
}

export function PickupPointPicker({ onSelectionChange }: PickupPointPickerProps) {
  const [box, setBox] = useState<BoundingBox | null>(null)
  const [zoom, setZoom] = useState(DEFAULT_ZOOM)
  const [flyTo, setFlyTo] = useState<GeocodeResult | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const debouncedBox = useDebouncedValue(box, 400)
  const { data, isFetching, isError, isPlaceholderData, refetch } =
    usePickupPointsInViewport(debouncedBox)

  const markers: PickupPointMarker[] = data?.markers ?? []
  const total = data?.total ?? 0
  const truncated = total > markers.length

  const onViewportChange = useCallback((nextBox: BoundingBox, nextZoom: number) => {
    setZoom(nextZoom)
    setBox((prev) => (boxesRoughlyEqual(prev, nextBox) ? prev : nextBox))
  }, [])

  const onMarkerClick = useCallback((marker: PickupPointMarker) => {
    setActiveId(marker.id)
  }, [])

  const handleSelect = useCallback(
    (id: string) => {
      setSelectedId(id)
      onSelectionChange?.(id)
    },
    [onSelectionChange],
  )

  return (
    <div className={`${styles.root} ${activeId ? styles.withPanel : ''}`}>
      <div className={styles.mapPane}>
        <MapView
          markers={markers}
          box={box}
          zoom={zoom}
          selectedId={selectedId}
          activeId={activeId}
          flyTo={flyTo}
          onViewportChange={onViewportChange}
          onMarkerClick={onMarkerClick}
        />

        <div className={styles.searchOverlay}>
          {/* friss referencia, hogy ugyanarra a találatra kattintva is odaugorjon */}
          <SearchBox onSelect={(result) => setFlyTo({ ...result })} />
        </div>

        <div className={styles.statusBar} aria-live="polite">
          {isError ? (
            <ErrorState
              title="A csomagpontok betöltése nem sikerült."
              onRetry={() => void refetch()}
              compact
            />
          ) : (
            <div className={styles.statusInner}>
              {isFetching && !isPlaceholderData ? (
                <Spinner label="Csomagpontok betöltése…" size={16} />
              ) : (
                <span className={styles.count}>
                  {markers.length === 0
                    ? 'Nincs csomagpont a látható területen.'
                    : truncated
                      ? `${markers.length}+ csomagpont — nagyíts rá a teljes listához`
                      : `${markers.length} csomagpont a látható területen`}
                </span>
              )}
              {isFetching && isPlaceholderData ? <Spinner size={14} /> : null}
            </div>
          )}
        </div>
      </div>

      {activeId ? (
        <div className={styles.panelPane}>
          <InfoPanel
            key={activeId}
            activeId={activeId}
            selectedId={selectedId}
            onSelect={handleSelect}
            onClose={() => setActiveId(null)}
          />
        </div>
      ) : null}
    </div>
  )
}
