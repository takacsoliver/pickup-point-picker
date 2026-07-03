import { useMemo } from 'react'
import Supercluster from 'supercluster'
import type { PickupPointMarker } from '@/api/types'

export interface MarkerProps {
  marker: PickupPointMarker
}

export type MarkerFeature = Supercluster.PointFeature<MarkerProps>
export type ClusterFeature = Supercluster.ClusterFeature<Supercluster.AnyProps>
export type ClusterOrMarker = MarkerFeature | ClusterFeature

export type BBox = [number, number, number, number]

export interface SuperclusterResult {
  clusters: ClusterOrMarker[]
  getExpansionZoom: (clusterId: number) => number
}

export function isCluster(feature: ClusterOrMarker): feature is ClusterFeature {
  return 'cluster' in feature.properties && feature.properties.cluster === true
}

export function useSupercluster(
  markers: PickupPointMarker[],
  bounds: BBox | null,
  zoom: number,
): SuperclusterResult {
  const index = useMemo(() => {
    const supercluster = new Supercluster<MarkerProps>({ radius: 64, maxZoom: 17 })
    supercluster.load(
      markers.map((marker) => ({
        type: 'Feature',
        properties: { marker },
        geometry: {
          type: 'Point',
          coordinates: [marker.location.longitude, marker.location.latitude],
        },
      })),
    )
    return supercluster
  }, [markers])

  const clusters = useMemo<ClusterOrMarker[]>(() => {
    if (!bounds) return []
    return index.getClusters(bounds, Math.round(zoom))
  }, [index, bounds, zoom])

  return {
    clusters,
    getExpansionZoom: (clusterId: number) => Math.min(index.getClusterExpansionZoom(clusterId), 17),
  }
}
