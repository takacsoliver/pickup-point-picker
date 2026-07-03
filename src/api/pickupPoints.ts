import { ClientError } from 'graphql-request'
import { config } from '@/config'
import { ApiError, gqlClient } from './client'
import { PickupPointDetailDocument, PickupPointsInViewportDocument } from './generated/graphql'
import type { BoundingBox, PickupPointDetail, ViewportResult } from './types'

const SESSION_INVALID = 'A munkamenet lejárt vagy érvénytelen.'

function toApiError(error: unknown): ApiError {
  // a QueryClient nem retry-zik viewport-váltás esetén
  if (error instanceof DOMException && error.name === 'AbortError') throw error
  if (error instanceof ApiError) return error
  if (error instanceof ClientError) {
    const first = error.response.errors?.[0]?.message
    return new ApiError(first ?? 'A GraphQL kérés hibával tért vissza.', error)
  }
  if (error instanceof Error) return new ApiError(error.message, error)
  return new ApiError('Ismeretlen hiba történt a lekérés során.', error)
}

export async function fetchPickupPointsInViewport(
  box: BoundingBox,
  first: number,
  signal?: AbortSignal,
): Promise<ViewportResult> {
  try {
    const data = await gqlClient.request({
      document: PickupPointsInViewportDocument,
      variables: {
        sessionId: config.sessionId,
        sw: { latitude: box.south, longitude: box.west },
        ne: { latitude: box.north, longitude: box.east },
        first,
      },
      signal,
    })

    if (!data.session) throw new ApiError(SESSION_INVALID)
    const points = data.session.pickupPoint.pickupPoints.points
    return {
      markers: points.data,
      total: points.paginatorInfo.total,
    }
  } catch (error) {
    throw toApiError(error)
  }
}

export async function fetchPickupPointDetail(
  id: string,
  signal?: AbortSignal,
): Promise<PickupPointDetail | null> {
  try {
    const data = await gqlClient.request({
      document: PickupPointDetailDocument,
      variables: { sessionId: config.sessionId, id },
      signal,
    })
    if (!data.session) throw new ApiError(SESSION_INVALID)
    return data.session.pickupPoint.pickupPoint ?? null
  } catch (error) {
    throw toApiError(error)
  }
}
