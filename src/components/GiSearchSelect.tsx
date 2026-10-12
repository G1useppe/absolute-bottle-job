'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { Search, Check, ChevronDown, X } from 'lucide-react'
import { WINE_GI_GROUPS, normalizeGiSearch } from '@/lib/gis'

type FlatGiOption = {
  gi: string
  regionGroup: string
  searchText: string
}

const FLAT_OPTIONS: FlatGiOption[] = WINE_GI_GROUPS.flatMap((group) =>
  group.gis.map((gi) => ({
    gi,
    regionGroup: group.regionGroup,
    searchText: normalizeGiSearch(`${gi} ${group.regionGroup}`),
  }))
)

export default function GiSearchSelect() {
  const [selectedGi, setSelectedGi] = useState<string>('')
  const [query, setQuery] = useState<string>('')
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const [highlightedIndex, setHighlightedIndex] = useState<number>(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const filteredOptions = useMemo(() => {
    const cleanQuery = normalizeGiSearch(query)
    if (!cleanQuery) return FLAT_OPTIONS
    return FLAT_OPTIONS.filter((item) => item.searchText.includes(cleanQuery))
  }, [query])

  // Enforce HTML5 validity so the form cannot submit unless a real GI is locked in
  useEffect(() => {
    if (!inputRef.current) return
    if (!selectedGi) {
      inputRef.current.setCustomValidity(
        'Please search and select an official wine GI from the list.'
      )
    } else {
      inputRef.current.setCustomValidity('')
    }
  }, [selectedGi, query])

  // Reset input automatically when the parent form submits
  useEffect(() => {
    const form = containerRef.current?.closest('form')
    if (!form) return
    const handleReset = () => {
      setSelectedGi('')
      setQuery('')
      setIsOpen(false)
    }
    form.addEventListener('reset', handleReset)
    return () => form.removeEventListener('reset', handleReset)
  }, [])

  // Close dropdown when clicking outside, snapping to an exact match if typed
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
        const normalizedTyped = normalizeGiSearch(query)
        const exactMatch = FLAT_OPTIONS.find(
          (opt) => normalizeGiSearch(opt.gi) === normalizedTyped
        )
        if (exactMatch) {
          setSelectedGi(exactMatch.gi)
          setQuery(exactMatch.gi)
        } else if (selectedGi) {
          setQuery(selectedGi)
        } else {
          setQuery('')
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [query, selectedGi])

  const selectOption = (gi: string) => {
    setSelectedGi(gi)
    setQuery(gi)
    setIsOpen(false)
  }

  const clearSelection = () => {
    setSelectedGi('')
    setQuery('')
    setIsOpen(true)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setIsOpen(true)
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex((prev) =>
        Math.min(prev + 1, Math.max(filteredOptions.length - 1, 0))
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex((prev) => Math.max(prev - 1, 0))
    } else if (e.key === 'Enter' && isOpen) {
      e.preventDefault()
      if (filteredOptions[highlightedIndex]) {
        selectOption(filteredOptions[highlightedIndex].gi)
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      if (selectedGi) setQuery(selectedGi)
    }
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Hidden input carries the validated canonical GI string to the Server Action */}
      <input type="hidden" name="gi" value={selectedGi} />

      <div className="relative flex items-center">
        <Search
          size={15}
          className="absolute left-3 pointer-events-none opacity-60"
        />

        <input
          ref={inputRef}
          type="text"
          required
          value={query}
          placeholder="Search Official GI (e.g. Barolo, Etna, Hunter Valley)..."
          onFocus={() => {
            setIsOpen(true)
            setHighlightedIndex(0)
          }}
          onChange={(e) => {
            const val = e.target.value
            setQuery(val)
            setIsOpen(true)
            setHighlightedIndex(0)

            const exact = FLAT_OPTIONS.find(
              (opt) => normalizeGiSearch(opt.gi) === normalizeGiSearch(val)
            )
            setSelectedGi(exact ? exact.gi : '')
          }}
          onKeyDown={handleKeyDown}
          className={`w-full theme-input pl-9 pr-16 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            selectedGi ? 'border-[#E04F33]' : ''
          }`}
        />

        <div className="absolute right-2.5 flex items-center gap-1">
          {selectedGi && (
            <span
              style={{ fontFamily: 'var(--font-mono)' }}
              className="px-1.5 py-0.5 rounded bg-[#C8D63E] text-[#1C241B] text-[10px] font-bold border border-[#1C241B]"
            >
              GI OK
            </span>
          )}
          {query ? (
            <button
              type="button"
              onClick={clearSelection}
              className="p-1 opacity-60 hover:opacity-100 cursor-pointer"
              title="Clear GI"
            >
              <X size={14} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="p-1 opacity-60 hover:opacity-100 cursor-pointer"
              title="Browse GIs"
            >
              <ChevronDown size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Searchable Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-2 max-h-72 overflow-y-auto rounded-2xl theme-card p-1.5">
          {filteredOptions.length === 0 ? (
            <div className="p-3 text-xs opacity-75 text-center font-medium">
              No matching GI found for &ldquo;{query}&rdquo;. Try searching by
              region or country (e.g. Piedmont, Tuscany, Bordeaux).
            </div>
          ) : (
            filteredOptions.slice(0, 60).map((opt, idx) => {
              const isSelected = selectedGi === opt.gi
              const isHighlighted = idx === highlightedIndex

              return (
                <button
                  key={`${opt.regionGroup}-${opt.gi}`}
                  type="button"
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => selectOption(opt.gi)}
                  className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                    isHighlighted
                      ? 'bg-[#C8D63E] text-[#1C241B] font-bold'
                      : 'hover:opacity-90'
                  }`}
                >
                  <div>
                    <div className="font-bold text-sm">{opt.gi}</div>
                    <div
                      style={{ fontFamily: 'var(--font-mono)' }}
                      className="text-[10px] uppercase opacity-70"
                    >
                      {opt.regionGroup}
                    </div>
                  </div>
                  {isSelected && <Check size={15} className="shrink-0" />}
                </button>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
