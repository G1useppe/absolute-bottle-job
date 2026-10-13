'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { Grape, ChevronDown, Check, Sparkles } from 'lucide-react'
import {
  GRAPE_GROUPS,
  ALL_KNOWN_GRAPES,
  normalizeGrapeSearch,
} from '@/lib/grapes'

export default function GrapeSearchSelect({
  defaultValue = 'Shiraz',
}: {
  defaultValue?: string
}) {
  const [selectedGrape, setSelectedGrape] = useState(defaultValue)
  const [query, setQuery] = useState(defaultValue)
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  const filteredGroups = useMemo(() => {
    const q = normalizeGrapeSearch(query)
    if (!q || query === selectedGrape) {
      return GRAPE_GROUPS
    }

    return GRAPE_GROUPS.map((group) => ({
      category: group.category,
      grapes: group.grapes.filter(
        (g) =>
          normalizeGrapeSearch(g).includes(q) ||
          normalizeGrapeSearch(group.category).includes(q)
      ),
    })).filter((group) => group.grapes.length > 0)
  }, [query, selectedGrape])

  const flatVisibleGrapes = useMemo(
    () => filteredGroups.flatMap((g) => g.grapes),
    [filteredGroups]
  )

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
        const exact = ALL_KNOWN_GRAPES.find(
          (g) => normalizeGrapeSearch(g) === normalizeGrapeSearch(query)
        )
        if (exact) {
          setSelectedGrape(exact)
          setQuery(exact)
        } else if (query.trim().length > 0) {
          // Allow custom blends if user typed one manually
          setSelectedGrape(query.trim())
          setQuery(query.trim())
        } else {
          setQuery(selectedGrape)
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [query, selectedGrape])

  const selectOption = (grape: string) => {
    setSelectedGrape(grape)
    setQuery(grape)
    setIsOpen(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setIsOpen(true)
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex((prev) =>
        Math.min(prev + 1, Math.max(flatVisibleGrapes.length - 1, 0))
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex((prev) => Math.max(prev - 1, 0))
    } else if (e.key === 'Enter' && isOpen) {
      e.preventDefault()
      const target = flatVisibleGrapes[highlightedIndex]
      if (target) {
        selectOption(target)
      } else if (query.trim().length > 0) {
        selectOption(query.trim())
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      setQuery(selectedGrape)
    }
  }

  const hasExactMatch = ALL_KNOWN_GRAPES.some(
    (g) => normalizeGrapeSearch(g) === normalizeGrapeSearch(query)
  )

  return (
    <div ref={containerRef} className="relative">
      {/* Hidden input submitted with the Quick Stash form */}
      <input type="hidden" name="grapeVariety" value={selectedGrape} required />

      <div className="relative flex items-center">
        <Grape
          size={15}
          className="absolute left-3 opacity-60 pointer-events-none"
        />
        <input
          type="text"
          value={query}
          onFocus={() => {
            setIsOpen(true)
            setQuery('')
            setHighlightedIndex(0)
          }}
          onChange={(e) => {
            setQuery(e.target.value)
            setIsOpen(true)
            setHighlightedIndex(0)
          }}
          onKeyDown={handleKeyDown}
          placeholder={`Search 500+ Grapes & Blends (${selectedGrape})...`}
          className="w-full theme-input pl-9 pr-8 py-2.5 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#E04F33]"
          aria-label="Grape Variety or Blend"
        />
        <button
          type="button"
          onClick={() => {
            if (!isOpen) setQuery('')
            setIsOpen(!isOpen)
          }}
          className="absolute right-2.5 opacity-60 hover:opacity-100 cursor-pointer"
        >
          <ChevronDown size={16} />
        </button>
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1.5 w-full max-h-72 overflow-y-auto rounded-2xl theme-card p-2 space-y-2">
          {filteredGroups.map((group) => (
            <div key={group.category}>
              <div
                style={{ fontFamily: 'var(--font-mono)' }}
                className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider opacity-60"
              >
                {group.category}
              </div>
              <div className="space-y-0.5">
                {group.grapes.map((grape) => {
                  const isSelected = grape === selectedGrape
                  const isHighlighted =
                    flatVisibleGrapes[highlightedIndex] === grape
                  return (
                    <button
                      key={grape}
                      type="button"
                      onMouseEnter={() =>
                        setHighlightedIndex(flatVisibleGrapes.indexOf(grape))
                      }
                      onClick={() => selectOption(grape)}
                      className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-[#E04F33] text-[#FFFDF9]'
                          : isSelected
                          ? 'bg-[#D4E44A] text-[#1C241B]'
                          : 'hover:bg-black/5'
                      }`}
                    >
                      <span>{grape}</span>
                      {isSelected && <Check size={13} />}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          {/* Option to use custom grape/blend if not in the 500+ list */}
          {query.trim().length > 0 && !hasExactMatch && (
            <button
              type="button"
              onClick={() => selectOption(query.trim())}
              className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between bg-[#D4E44A]/30 hover:bg-[#D4E44A] text-[#1C241B] cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Sparkles size={13} />
                Use custom grape/blend: &ldquo;{query.trim()}&rdquo;
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
