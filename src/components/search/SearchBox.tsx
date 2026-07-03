import { useId, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { geocode, type GeocodeResult } from '@/api/geocode'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { Spinner } from '@/components/ui/Spinner'
import styles from './SearchBox.module.css'

interface SearchBoxProps {
  onSelect: (result: GeocodeResult) => void
}

export function SearchBox({ onSelect }: SearchBoxProps) {
  const [term, setTerm] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  // kiválasztás után a `term` a rövidített címre vált -> ne kérjünk rá újra geokódot
  const [justSelected, setJustSelected] = useState(false)
  const inputId = useId()
  const listId = useId()
  const blurTimer = useRef<number | undefined>(undefined)

  const debounced = useDebouncedValue(term.trim(), 350)

  const { data, isFetching, isError } = useQuery({
    queryKey: ['geocode', debounced],
    queryFn: ({ signal }) => geocode(debounced, signal),
    enabled: debounced.length >= 3 && !justSelected,
    staleTime: 5 * 60_000,
  })

  const results = data ?? []
  const showPanel = open && debounced.length >= 3 && !justSelected

  function commit(result: GeocodeResult) {
    onSelect(result)
    setTerm(result.label.split(',')[0] ?? result.label)
    setOpen(false)
    setActiveIndex(-1)
    setJustSelected(true)
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!showPanel || results.length === 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((i) => (i + 1) % results.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((i) => (i <= 0 ? results.length - 1 : i - 1))
    } else if (event.key === 'Enter') {
      const target = results[activeIndex] ?? results[0]
      if (target) {
        event.preventDefault()
        commit(target)
      }
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className={styles.root}>
      <label htmlFor={inputId} className="sr-only">
        Város vagy cím keresése
      </label>
      <div className={styles.field}>
        <svg className={styles.searchIcon} viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M21 21l-4.3-4.3M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <input
          id={inputId}
          type="text"
          className={styles.input}
          placeholder="Város vagy cím keresése…"
          value={term}
          onChange={(event) => {
            setTerm(event.target.value)
            setOpen(true)
            setActiveIndex(-1)
            setJustSelected(false)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            // delay, hogy a találat mousedown-ja előbb fusson le a bezárásnál
            blurTimer.current = window.setTimeout(() => setOpen(false), 120)
          }}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          autoComplete="off"
          spellCheck={false}
        />
        {isFetching ? <Spinner size={16} /> : null}
      </div>

      {showPanel ? (
        <ul className={styles.results} id={listId} role="listbox">
          {isError ? (
            <li className={styles.message}>A keresés nem elérhető. Próbáld újra.</li>
          ) : results.length === 0 && !isFetching ? (
            <li className={styles.message}>Nincs találat.</li>
          ) : (
            results.map((result, index) => (
              <li
                key={result.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                className={`${styles.result} ${index === activeIndex ? styles.active : ''}`}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => {
                  event.preventDefault()
                  window.clearTimeout(blurTimer.current)
                  commit(result)
                }}
              >
                {result.label}
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  )
}
