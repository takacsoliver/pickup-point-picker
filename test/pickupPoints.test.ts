import { afterEach, describe, expect, it, vi } from 'vitest'
import { ClientError } from 'graphql-request'
import { ApiError, gqlClient } from '@/api/client'
import { fetchPickupPointDetail, fetchPickupPointsInViewport } from '@/api/pickupPoints'

const box = { south: 47.4, west: 18.9, north: 47.6, east: 19.2 }

type ClientErrorArgs = ConstructorParameters<typeof ClientError>

afterEach(() => vi.restoreAllMocks())

describe('fetchPickupPointsInViewport', () => {
  it('maps the response to markers + total', async () => {
    const markers = [{ id: 'a', type: 'LOCKER', location: { latitude: 47.5, longitude: 19.0 } }]
    vi.spyOn(gqlClient, 'request').mockResolvedValue({
      session: {
        pickupPoint: {
          pickupPoints: { points: { paginatorInfo: { total: 42, count: 1 }, data: markers } },
        },
      },
    })

    const result = await fetchPickupPointsInViewport(box, 1000)
    expect(result.total).toBe(42)
    expect(result.markers).toEqual(markers)
  })

  it('throws when the session is null (expired/invalid) instead of silently returning empty', async () => {
    vi.spyOn(gqlClient, 'request').mockResolvedValue({ session: null })
    await expect(fetchPickupPointsInViewport(box, 1000)).rejects.toBeInstanceOf(ApiError)
  })

  it('re-throws AbortError so the QueryClient does not retry it', async () => {
    const abort = new DOMException('aborted', 'AbortError')
    vi.spyOn(gqlClient, 'request').mockRejectedValue(abort)
    await expect(fetchPickupPointsInViewport(box, 1000)).rejects.toBe(abort)
  })

  it('wraps a GraphQL ClientError into an ApiError with the server message', async () => {
    const clientError = new ClientError(
      { status: 200, errors: [{ message: 'Boom' }] } as unknown as ClientErrorArgs[0],
      { query: 'query {}' },
    )
    vi.spyOn(gqlClient, 'request').mockRejectedValue(clientError)
    await expect(fetchPickupPointsInViewport(box, 1000)).rejects.toBeInstanceOf(ApiError)
    await expect(fetchPickupPointsInViewport(box, 1000)).rejects.toThrow('Boom')
  })
})

describe('fetchPickupPointDetail', () => {
  it('returns the pickup point when found', async () => {
    const detail = { id: 'x', name: 'Teszt pont' }
    vi.spyOn(gqlClient, 'request').mockResolvedValue({
      session: { pickupPoint: { pickupPoint: detail } },
    })
    expect(await fetchPickupPointDetail('x')).toEqual(detail)
  })

  it('returns null when the point is missing', async () => {
    vi.spyOn(gqlClient, 'request').mockResolvedValue({
      session: { pickupPoint: { pickupPoint: null } },
    })
    expect(await fetchPickupPointDetail('missing')).toBeNull()
  })
})
