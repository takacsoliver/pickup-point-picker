import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { geocode, type GeocodeResult } from '@/api/geocode'
import { SearchBox } from '@/components/search/SearchBox'

vi.mock('@/api/geocode', () => ({ geocode: vi.fn() }))

const results: GeocodeResult[] = [
  {
    id: '1',
    label: 'Szeged, Csongrád-Csanád, Magyarország',
    latitude: 46.25,
    longitude: 20.14,
    boundingBox: null,
  },
  { id: '2', label: 'Szegvár, Magyarország', latitude: 46.6, longitude: 20.2, boundingBox: null },
]

function renderWithClient(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

beforeEach(() => {
  vi.mocked(geocode).mockReset()
  vi.mocked(geocode).mockResolvedValue(results)
})

describe('SearchBox', () => {
  it('geocodes the term and lets the user pick a result with the keyboard', async () => {
    const onSelect = vi.fn()
    const user = userEvent.setup()
    renderWithClient(<SearchBox onSelect={onSelect} />)

    await user.type(screen.getByRole('combobox'), 'Szeged')

    const options = await screen.findAllByRole('option', undefined, { timeout: 3000 })
    expect(options).toHaveLength(2)

    await user.keyboard('{ArrowDown}')
    expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith(results[0])
  })

  it('shows a "no results" message when geocoding returns nothing', async () => {
    vi.mocked(geocode).mockResolvedValue([])
    const user = userEvent.setup()
    renderWithClient(<SearchBox onSelect={vi.fn()} />)

    await user.type(screen.getByRole('combobox'), 'xyzxyz')
    expect(
      await screen.findByText('Nincs találat.', undefined, { timeout: 3000 }),
    ).toBeInTheDocument()
  })
})
