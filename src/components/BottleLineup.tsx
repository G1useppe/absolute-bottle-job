'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  LayoutGrid,
  Table2,
  Save,
  RotateCcw,
  Trash2,
  Search,
  AlertCircle,
  Check,
} from 'lucide-react'
import WineCard from './WineCard'
import { ALL_KNOWN_GIS, normalizeGiSearch } from '@/lib/gis'
import { ALL_KNOWN_GRAPES } from '@/lib/grapes'
import {
  saveBulkWineEdits,
  deleteBottle,
  WineUpdatePayload,
} from '@/app/actions'

type WineItem = {
  id: number
  winery: string
  name: string | null
  gi: string
  grapeVariety: string
  styleCategory: string
  vintage: number | null
  drinkFrom: number | null
  drinkUntil: number | null
  quantity: number
  location: string | null
  color: string
}

const WINE_COLORS = [
  'Red',
  'White',
  'Rosé',
  'Sparkling Rosé',
  'Orange',
  'Sparkling',
  'Dessert',
]

export default function BottleLineup({ wines }: { wines: WineItem[] }) {
  const [mode, setMode] = useState<'cards' | 'spreadsheet'>('cards')
  const [filterText, setFilterText] = useState('')
  const [drafts, setDrafts] = useState<Record<number, WineItem>>({})
  const [isSaving, setIsSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)

  useEffect(() => {
    const initialMap: Record<number, WineItem> = {}
    wines.forEach((w) => {
      initialMap[w.id] = { ...w }
    })
    setDrafts(initialMap)
    setConfirmDeleteId(null)
  }, [wines])

  const dirtyIds = useMemo(() => {
    const set = new Set<number>()
    wines.forEach((orig) => {
      const d = drafts[orig.id]
      if (!d) return
      const isDifferent =
        d.winery !== orig.winery ||
        (d.name || '') !== (orig.name || '') ||
        d.gi !== orig.gi ||
        d.grapeVariety !== orig.grapeVariety ||
        d.styleCategory !== orig.styleCategory ||
        Number(d.vintage || 0) !== Number(orig.vintage || 0) ||
        Number(d.drinkFrom || 0) !== Number(orig.drinkFrom || 0) ||
        Number(d.drinkUntil || 0) !== Number(orig.drinkUntil || 0) ||
        Number(d.quantity) !== Number(orig.quantity) ||
        (d.location || '') !== (orig.location || '') ||
        d.color !== orig.color

      if (isDifferent) set.add(orig.id)
    })
    return set
  }, [wines, drafts])

  const filteredWines = useMemo(() => {
    const baseList = mode === 'cards' ? wines.filter((w) => w.quantity > 0) : wines
    const q = normalizeGiSearch(filterText)
    if (!q) return baseList
    return baseList.filter((w) => {
      const hay = normalizeGiSearch(
        `${w.winery} ${w.name || ''} ${w.gi} ${w.grapeVariety} ${w.styleCategory} ${w.vintage || ''} ${w.location || ''} ${w.color}`
      )
      return hay.includes(q)
    })
  }, [wines, filterText, mode])

  const handleCellChange = (
    id: number,
    field: keyof WineItem,
    value: string | number | null
  ) => {
    setErrorMsg(null)
    setSaveSuccess(false)
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }))
  }

  const discardChanges = () => {
    const resetMap: Record<number, WineItem> = {}
    wines.forEach((w) => {
      resetMap[w.id] = { ...w }
    })
    setDrafts(resetMap)
    setErrorMsg(null)
  }

  const handleSaveAll = async () => {
    if (dirtyIds.size === 0) return
    setErrorMsg(null)
    setSaveSuccess(false)

    const payload: WineUpdatePayload[] = []

    for (const id of Array.from(dirtyIds)) {
      const row = drafts[id]
      if (!row) continue

      const matchedGi = ALL_KNOWN_GIS.find(
        (g) => normalizeGiSearch(g) === normalizeGiSearch(row.gi)
      )
      if (!matchedGi) {
        setErrorMsg(
          `Row #${row.id} (${row.winery}): "${row.gi}" is not a recognized Official GI. Pick a match from the GI suggestions.`
        )
        return
      }

      payload.push({
        id: row.id,
        winery: row.winery,
        name: row.name,
        gi: matchedGi,
        grapeVariety: row.grapeVariety,
        styleCategory: row.styleCategory,
        vintage: row.vintage ? Number(row.vintage) : null,
        drinkFrom: row.drinkFrom ? Number(row.drinkFrom) : null,
        drinkUntil: row.drinkUntil ? Number(row.drinkUntil) : null,
        quantity: Number(row.quantity),
        location: row.location,
        color: row.color,
      })
    }

    try {
      setIsSaving(true)
      await saveBulkWineEdits(payload)
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 2500)
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save changes.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleKeyDownInCell = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSaveAll()
    }
  }

  return (
    <section>
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-2xl font-black"
          >
            Bottle Lineup
          </h2>
          <p className="text-xs opacity-75 font-medium">
            {mode === 'cards'
              ? 'Active cellar bottles — switch to Spreadsheet Mode to bulk-edit all records'
              : 'Spreadsheet Mode — Tab across cells to edit, then hit Enter or Save Changes'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex items-center">
            <Search
              size={14}
              className="absolute left-3 opacity-60 pointer-events-none"
            />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter bottles..."
              className="theme-input pl-8 pr-3 py-1.5 rounded-xl text-xs font-semibold w-44 sm:w-52"
            />
          </div>

          <div className="inline-flex rounded-xl p-1 theme-recessed gap-1">
            <button
              type="button"
              onClick={() => setMode('cards')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mode === 'cards'
                  ? 'bg-[#1C241B] text-[#F6F1E6] shadow-sm'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <LayoutGrid size={14} />
              Cards
            </button>
            <button
              type="button"
              onClick={() => setMode('spreadsheet')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mode === 'spreadsheet'
                  ? 'bg-[#E04F33] text-[#FFFDF9] shadow-sm'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Table2 size={14} />
              Spreadsheet
            </button>
          </div>
        </div>
      </div>

      {filteredWines.length === 0 && mode === 'cards' ? (
        <div className="text-center py-16 theme-card rounded-3xl opacity-80 font-semibold">
          No active bottles matching filter. Check the Cork Archive or switch to
          Spreadsheet Mode!
        </div>
      ) : mode === 'cards' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWines.map((wine) => (
            <WineCard key={wine.id} wine={wine} />
          ))}
        </div>
      ) : (
        <div className="theme-card rounded-3xl overflow-hidden animate-in fade-in">
          <datalist id="official-gi-datalist">
            {ALL_KNOWN_GIS.map((gi) => (
              <option key={gi} value={gi} />
            ))}
          </datalist>

          <datalist id="official-grape-datalist">
            {ALL_KNOWN_GRAPES.map((grape) => (
              <option key={grape} value={grape} />
            ))}
          </datalist>

          <div className="p-4 border-b-2 border-[var(--border-ink)] theme-recessed flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold">
              <span
                style={{ fontFamily: 'var(--font-mono)' }}
                className={`px-2.5 py-1 rounded-md border border-[#1C241B] ${
                  dirtyIds.size > 0
                    ? 'bg-[#D4E44A] text-[#1C241B]'
                    : 'bg-[#1C241B] text-[#F6F1E6]'
                }`}
              >
                {dirtyIds.size} {dirtyIds.size === 1 ? 'ROW' : 'ROWS'} MODIFIED
              </span>
              {saveSuccess && (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-md bg-[#C8D63E] text-[#1C241B] border border-[#1C241B]">
                  <Check size={13} /> Saved to SQLite
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={dirtyIds.size === 0 || isSaving}
                onClick={discardChanges}
                className="retro-btn flex items-center gap-1.5 px-3 py-1.5 rounded-xl theme-card text-xs font-bold disabled:opacity-35 cursor-pointer"
              >
                <RotateCcw size={13} />
                Discard Edits
              </button>
              <button
                type="button"
                disabled={dirtyIds.size === 0 || isSaving}
                onClick={handleSaveAll}
                className="retro-btn flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#C8D63E] text-[#1C241B] text-xs font-bold disabled:opacity-35 cursor-pointer"
              >
                <Save size={14} />
                {isSaving
                  ? 'Saving...'
                  : `Save Changes (${dirtyIds.size})`}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="px-4 py-3 bg-[#C93B2B] text-[#FFFDF9] border-b-2 border-[var(--border-ink)] flex items-center gap-2 text-xs font-bold">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left min-w-[1180px]">
              <thead>
                <tr
                  style={{ fontFamily: 'var(--font-mono)' }}
                  className="border-b-2 border-[var(--border-ink)] text-[11px] uppercase tracking-wider opacity-80 theme-recessed"
                >
                  <th className="py-2.5 px-3 border-r border-[var(--border-ink)] w-12 text-center">
                    ID
                  </th>
                  <th className="py-2.5 px-3 border-r border-[var(--border-ink)] min-w-[155px]">
                    Producer / Estate
                  </th>
                  <th className="py-2.5 px-3 border-r border-[var(--border-ink)] min-w-[130px]">
                    Cuvée
                  </th>
                  <th className="py-2.5 px-3 border-r border-[var(--border-ink)] min-w-[180px]">
                    Official GI
                  </th>
                  <th className="py-2.5 px-3 border-r border-[var(--border-ink)] min-w-[150px]">
                    Grape / Blend
                  </th>
                  <th className="py-2.5 px-3 border-r border-[var(--border-ink)] min-w-[110px]">
                    Style
                  </th>
                  <th className="py-2.5 px-3 border-r border-[var(--border-ink)] w-20 text-center">
                    Vintage
                  </th>
                  <th className="py-2.5 px-3 border-r border-[var(--border-ink)] w-20 text-center">
                    From
                  </th>
                  <th className="py-2.5 px-3 border-r border-[var(--border-ink)] w-20 text-center">
                    Until
                  </th>
                  <th className="py-2.5 px-3 border-r border-[var(--border-ink)] w-28">
                    Color
                  </th>
                  <th className="py-2.5 px-3 border-r border-[var(--border-ink)] w-16 text-center">
                    Qty
                  </th>
                  <th className="py-2.5 px-3 border-r border-[var(--border-ink)] min-w-[120px]">
                    Slots
                  </th>
                  <th className="py-2.5 px-3 w-20 text-center">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-ink)] text-xs">
                {filteredWines.map((orig) => {
                  const row = drafts[orig.id] || orig
                  const isDirty = dirtyIds.has(orig.id)
                  const isGiValid = ALL_KNOWN_GIS.some(
                    (g) => normalizeGiSearch(g) === normalizeGiSearch(row.gi)
                  )

                  return (
                    <tr
                      key={orig.id}
                      className={`transition-colors ${
                        isDirty ? 'bg-[#D4E44A]/20' : 'hover:bg-black/5'
                      }`}
                    >
                      <td
                        style={{ fontFamily: 'var(--font-mono)' }}
                        className="py-1.5 px-2 border-r border-[var(--border-ink)] text-center font-bold opacity-60"
                      >
                        #{orig.id}
                      </td>
                      <td className="p-0 border-r border-[var(--border-ink)]">
                        <input
                          type="text"
                          value={row.winery}
                          onChange={(e) =>
                            handleCellChange(orig.id, 'winery', e.target.value)
                          }
                          onKeyDown={handleKeyDownInCell}
                          className="w-full px-2.5 py-2 bg-transparent font-bold focus:outline-none focus:bg-[#D4E44A]/30"
                        />
                      </td>
                      <td className="p-0 border-r border-[var(--border-ink)]">
                        <input
                          type="text"
                          value={row.name || ''}
                          placeholder="—"
                          onChange={(e) =>
                            handleCellChange(orig.id, 'name', e.target.value)
                          }
                          onKeyDown={handleKeyDownInCell}
                          className="w-full px-2.5 py-2 bg-transparent font-medium focus:outline-none focus:bg-[#D4E44A]/30"
                        />
                      </td>
                      <td className="p-0 border-r border-[var(--border-ink)]">
                        <input
                          type="text"
                          list="official-gi-datalist"
                          value={row.gi}
                          onChange={(e) =>
                            handleCellChange(orig.id, 'gi', e.target.value)
                          }
                          onKeyDown={handleKeyDownInCell}
                          className={`w-full px-2.5 py-2 bg-transparent font-semibold focus:outline-none focus:bg-[#D4E44A]/30 ${
                            !isGiValid
                              ? 'bg-[#C93B2B]/25 text-[#C93B2B] underline decoration-wavy'
                              : ''
                          }`}
                        />
                      </td>
                      <td className="p-0 border-r border-[var(--border-ink)]">
                        <input
                          type="text"
                          list="official-grape-datalist"
                          value={row.grapeVariety}
                          onChange={(e) =>
                            handleCellChange(
                              orig.id,
                              'grapeVariety',
                              e.target.value
                            )
                          }
                          onKeyDown={handleKeyDownInCell}
                          className="w-full px-2.5 py-2 bg-transparent font-medium focus:outline-none focus:bg-[#D4E44A]/30"
                        />
                      </td>
                      <td className="p-0 border-r border-[var(--border-ink)]">
                        <input
                          type="text"
                          value={row.styleCategory}
                          onChange={(e) =>
                            handleCellChange(
                              orig.id,
                              'styleCategory',
                              e.target.value
                            )
                          }
                          onKeyDown={handleKeyDownInCell}
                          className="w-full px-2.5 py-2 bg-transparent font-medium focus:outline-none focus:bg-[#D4E44A]/30"
                        />
                      </td>
                      <td className="p-0 border-r border-[var(--border-ink)]">
                        <input
                          type="number"
                          value={row.vintage || ''}
                          placeholder="NV"
                          onChange={(e) =>
                            handleCellChange(
                              orig.id,
                              'vintage',
                              e.target.value ? Number(e.target.value) : null
                            )
                          }
                          onKeyDown={handleKeyDownInCell}
                          style={{ fontFamily: 'var(--font-mono)' }}
                          className="w-full px-2 py-2 bg-transparent text-center font-bold focus:outline-none focus:bg-[#D4E44A]/30"
                        />
                      </td>
                      <td className="p-0 border-r border-[var(--border-ink)]">
                        <input
                          type="number"
                          value={row.drinkFrom || ''}
                          placeholder="Auto"
                          onChange={(e) =>
                            handleCellChange(
                              orig.id,
                              'drinkFrom',
                              e.target.value ? Number(e.target.value) : null
                            )
                          }
                          onKeyDown={handleKeyDownInCell}
                          style={{ fontFamily: 'var(--font-mono)' }}
                          className="w-full px-2 py-2 bg-transparent text-center font-bold focus:outline-none focus:bg-[#D4E44A]/30"
                        />
                      </td>
                      <td className="p-0 border-r border-[var(--border-ink)]">
                        <input
                          type="number"
                          value={row.drinkUntil || ''}
                          placeholder="Auto"
                          onChange={(e) =>
                            handleCellChange(
                              orig.id,
                              'drinkUntil',
                              e.target.value ? Number(e.target.value) : null
                            )
                          }
                          onKeyDown={handleKeyDownInCell}
                          style={{ fontFamily: 'var(--font-mono)' }}
                          className="w-full px-2 py-2 bg-transparent text-center font-bold focus:outline-none focus:bg-[#D4E44A]/30"
                        />
                      </td>
                      <td className="p-0 border-r border-[var(--border-ink)]">
                        <select
                          value={row.color}
                          onChange={(e) =>
                            handleCellChange(orig.id, 'color', e.target.value)
                          }
                          className="w-full px-2 py-2 bg-transparent font-bold focus:outline-none focus:bg-[#D4E44A]/30 cursor-pointer"
                        >
                          {WINE_COLORS.map((c) => (
                            <option
                              key={c}
                              value={c}
                              className="bg-[#1C241B] text-[#F6F1E6]"
                            >
                              {c}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-0 border-r border-[var(--border-ink)]">
                        <input
                          type="number"
                          min={0}
                          value={row.quantity}
                          onChange={(e) =>
                            handleCellChange(
                              orig.id,
                              'quantity',
                              Number(e.target.value)
                            )
                          }
                          onKeyDown={handleKeyDownInCell}
                          style={{ fontFamily: 'var(--font-mono)' }}
                          className="w-full px-2 py-2 bg-transparent text-center font-bold focus:outline-none focus:bg-[#D4E44A]/30"
                        />
                      </td>
                      <td className="p-0 border-r border-[var(--border-ink)] relative">
                        <input
                          type="text"
                          value={row.location || ''}
                          placeholder="Unassigned"
                          onChange={(e) =>
                            handleCellChange(orig.id, 'location', e.target.value)
                          }
                          onKeyDown={handleKeyDownInCell}
                          style={{ fontFamily: 'var(--font-mono)' }}
                          className={`w-full px-2.5 py-2 bg-transparent font-bold uppercase focus:outline-none focus:bg-[#D4E44A]/30 ${
                            (row.location
                              ? row.location
                                  .split(',')
                                  .filter((s) => s.trim().length > 0).length
                              : 0) !== Number(row.quantity)
                              ? 'bg-[#C93B2B]/25 text-[#C93B2B] underline decoration-wavy'
                              : ''
                          }`}
                        />
                      </td>
                      <td className="py-1 px-2 text-center">
                        {confirmDeleteId === orig.id ? (
                          <button
                            type="button"
                            onClick={() => deleteBottle(orig.id)}
                            className="px-2 py-1 rounded bg-[#C93B2B] text-[#FFFDF9] text-[10px] font-bold uppercase cursor-pointer"
                          >
                            Confirm?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(orig.id)}
                            className="p-1.5 opacity-60 hover:opacity-100 hover:text-[#C93B2B] cursor-pointer"
                            title="Delete row"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
