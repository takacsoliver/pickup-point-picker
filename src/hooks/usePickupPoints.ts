import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchPickupPointDetail, fetchPickupPointsInViewport } from '@/api/pickupPoints'
import type { BoundingBox } from '@/api/types'
import { MAX_POINTS_PER_VIEWPORT } from '@/config'
import { boxKey } from '@/lib/geo'

export function usePickupPointsInViewport(box: BoundingBox | null) {
  return useQuery({
    queryKey: ['pickup-points', box && boxKey(box)],
    queryFn: ({ signal }) => fetchPickupPointsInViewport(box!, MAX_POINTS_PER_VIEWPORT, signal),
    enabled: box !== null,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  })
}

export function usePickupPointDetail(id: string | null) {
  return useQuery({
    queryKey: ['pickup-point', id],
    queryFn: ({ signal }) => fetchPickupPointDetail(id!, signal),
    enabled: id !== null,
    staleTime: 5 * 60_000,
  })
}
