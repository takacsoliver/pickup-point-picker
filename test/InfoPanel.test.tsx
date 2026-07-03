import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { PickupPointDetail } from '@/api/types'
import { InfoPanel } from '@/components/panel/InfoPanel'

interface DetailView {
  data: PickupPointDetail | null | undefined
  isLoading: boolean
  isError: boolean
  refetch: () => void
}

const detail: PickupPointDetail = {
  id: 'pp-1',
  pid: 100,
  name: 'FoxPost automata – Allee',
  type: 'LOCKER',
  isOpen: true,
  isOpenTwentyFourSeven: true,
  phone: null,
  hasWheelchairAccess: true,
  location: { latitude: 47.47, longitude: 19.04 },
  address: {
    country: 'HU',
    city: 'Budapest',
    postalCode: '1117',
    addressLine1: 'Október huszonharmadika u. 8-10.',
    addressLine2: null,
  },
  provider: { provider: 'FOX_POST', name: 'FoxPost', icon: null },
  openingHours: [{ day: 'MONDAY', start: { hour: 0, minute: 0 }, end: { hour: 24, minute: 0 } }],
}

const useDetailMock = vi.fn<() => DetailView>()
vi.mock('@/hooks/usePickupPoints', () => ({
  usePickupPointDetail: () => useDetailMock(),
}))

function loaded() {
  useDetailMock.mockReturnValue({
    data: detail,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  })
}

describe('InfoPanel', () => {
  it('shows loading feedback while the detail is being fetched', () => {
    useDetailMock.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      refetch: vi.fn(),
    })
    render(<InfoPanel activeId="pp-1" selectedId={null} onSelect={vi.fn()} onClose={vi.fn()} />)
    expect(screen.getByText(/Adatok betöltése/)).toBeInTheDocument()
  })

  it('renders the point details and calls onSelect when chosen', async () => {
    loaded()
    const onSelect = vi.fn()
    render(<InfoPanel activeId="pp-1" selectedId={null} onSelect={onSelect} onClose={vi.fn()} />)

    expect(screen.getByRole('heading', { name: /FoxPost automata/ })).toBeInTheDocument()
    expect(screen.getByText(/1117 Budapest/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Kiválasztás' }))
    expect(onSelect).toHaveBeenCalledWith('pp-1')
  })

  it('reflects the selected state as a disabled, confirmed button', () => {
    loaded()
    render(<InfoPanel activeId="pp-1" selectedId="pp-1" onSelect={vi.fn()} onClose={vi.fn()} />)
    expect(screen.getByRole('button', { name: /Kiválasztva/ })).toBeDisabled()
  })

  it('surfaces an error with a retry action when the fetch fails', () => {
    useDetailMock.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      refetch: vi.fn(),
    })
    render(<InfoPanel activeId="pp-1" selectedId={null} onSelect={vi.fn()} onClose={vi.fn()} />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
