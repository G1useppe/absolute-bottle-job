'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  RotateCcw,
  Search,
  MapPin,
  Globe2,
  Calendar,
  Archive,
  ThumbsUp,
  ThumbsDown,
  FileEdit,
  Check,
  X,
} from 'lucide-react'
import {
  unpopLogEntry,
  unpopCork,
  updatePopLogTicket,
} from '@/app/actions'
import { normalizeGiSearch } from '@/lib/gis'

type WineItem = {
  id: number
  winery: string
  name: string | null
  gi: string
  grapeVariety: string
  styleCategory: string
  vintage: number | null
  quantity: number
  location: string | null
  color: string
}

type PopLogEntry = {
  id: number
  wineId: number
  previousSlot: string | null
  poppedAt: string
  rating: number | null
  tastingNotes: string | null
  buyAgain: string | null
  pricePaid: number | null
  wine: WineItem
}

const badgeStyles: Record<
  string,
  { pill: string; accentBar: string; label: string }
> = {
  Red: {
    pill: 'bg-[#C93B2B] text-[#FFFDF9]',
    accentBar: 'bg-[#C93B2B]',
    label: 'Red',
  },
  White: {
    pill: 'bg-[#E9B842] text-[#1C241B]',
    accentBar: 'bg-[#E9B842]',
    label: 'White',
  },
  Rosé: {
    pill: 'bg-[#F0788C] text-[#1C241B]',
    accentBar: 'bg-[#F0788C]',
    label: 'Rosé',
  },
  Orange: {
    pill: 'bg-[#E87A2E] text-[#1C241B]',
    accentBar: 'bg-[#E87A2E]',
    label: 'Skin Contact',
  },
  Sparkling: {
    pill: 'bg-[#C8D63E] text-[#1C241B]',
    accentBar: 'bg-[#C8D63E]',
    label: 'Sparkling',
  },
}

export default function ArchiveLedger({
  logs,
  unloggedEmptyWines,
}: {
  logs: PopLogEntry[]
  unloggedEmptyWines: WineItem[]
}) {
  const [search, setSearch] = useState('')
  const [colorFilter, setColorFilter] = useState<string>('ALL')
  const [verdictFilter, setVerdictFilter] = useState<'ALL' | 'REBUY' | 'PASS'>(
    'ALL'
  )

  // Inline Tasting Ticket editor state
  const [editingLogId, setEditingLogId] = useState<number | null>(null)
  const [editBuyAgain, setEditBuyAgain] = useState<'REBUY' | 'PASS' | null>(
    null
  )
  const [editRating, setEditRating] = useState('')
  const [editPrice, setEditPrice] = useState('')
  const [editNotes, setEditNotes] = useState('')

  const startEditing = (entry: PopLogEntry) => {
    setEditingLogId(entry.id)
    setEditBuyAgain(
      entry.buyAgain === 'REBUY' || entry.buyAgain === 'PASS'
        ? entry.buyAgain
        : null
    )
    setEditRating(entry.rating ? String(entry.rating) : '')
    setEditPrice(entry.pricePaid ? String(entry.pricePaid) : '')
    setEditNotes(entry.tastingNotes || '')
  }

  const handleSaveTicket = async (logId: number) => {
    await updatePopLogTicket(logId, {
      buyAgain: editBuyAgain,
      rating: editRating ? Number(editRating) : null,
      pricePaid: editPrice ? Number(editPrice) : null,
      tastingNotes: editNotes,
    })
    setEditingLogId(null)
  }

  const filteredLogs = useMemo(() => {
    const q = normalizeGiSearch(search)
    return logs.filter((entry) => {
      const w = entry.wine
      if (colorFilter !== 'ALL' && w.color !== colorFilter) return false
      if (verdictFilter !== 'ALL' && entry.buyAgain !== verdictFilter)
        return false
      if (!q) return true
      const hay = normalizeGiSearch(
        `${w.winery} ${w.name || ''} ${w.gi} ${w.grapeVariety} ${
          w.styleCategory
        } ${w.vintage || ''} ${entry.previousSlot || ''} ${
          entry.tastingNotes || ''
        }`
      )
      return hay.includes(q)
    })
  }, [logs, search, colorFilter, verdictFilter])

  const formatPopDate = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleDateString('en-AU', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <section>
      {/* Filter & Search Bar */}
      <div className="mb-8 theme-card rounded-3xl p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'Red', 'White', 'Rosé', 'Orange', 'Sparkling'].map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => setColorFilter(col)}
              className={`retro-btn px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                colorFilter === col
                  ? 'bg-[#1C241B] text-[#D4E44A]'
                  : 'theme-recessed opacity-80 hover:opacity-100'
              }`}
            >
              {col === 'ALL' ? 'All Styles' : col}
            </button>
          ))}

          <span className="mx-1 opacity-30">|</span>

          <button
            type="button"
            onClick={() =>
              setVerdictFilter(verdictFilter === 'REBUY' ? 'ALL' : 'REBUY')
            }
            className={`retro-btn flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              verdictFilter === 'REBUY'
                ? 'bg-[#C8D63E] text-[#1C241B]'
                : 'theme-recessed opacity-80 hover:opacity-100'
            }`}
          >
            <ThumbsUp size={13} />
            Re-Buy Winners
          </button>

          <button
            type="button"
            onClick={() =>
              setVerdictFilter(verdictFilter === 'PASS' ? 'ALL' : 'PASS')
            }
            className={`retro-btn flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              verdictFilter === 'PASS'
                ? 'bg-[#C93B2B] text-[#FFFDF9]'
                : 'theme-recessed opacity-80 hover:opacity-100'
            }`}
          >
            <ThumbsDown size={13} />
            Passed
          </button>
        </div>

        <div className="relative flex items-center">
          <Search
            size={15}
            className="absolute left-3 opacity-60 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes, producer, GI..."
            className="theme-input pl-9 pr-4 py-2 rounded-xl text-xs font-semibold w-full lg:w-64"
          />
        </div>
      </div>

      {/* Popped Corks Ledger */}
      {filteredLogs.length === 0 && unloggedEmptyWines.length === 0 ? (
        <div className="text-center py-16 theme-card rounded-3xl">
          <Archive size={28} className="mx-auto mb-3 opacity-50" />
          <p
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-xl font-black"
          >
            No Matching Archive Entries
          </p>
          <p className="text-xs opacity-75 mt-1 font-medium">
            Pop a bottle in your cellar or clear your filters above to view your
            tasting history.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLogs.map((entry) => {
            const wine = entry.wine
            const theme = badgeStyles[wine.color] || badgeStyles.Red
            const hasCuvee = Boolean(wine.name && wine.name.trim().length > 0)
            const eyebrowText = hasCuvee
              ? `${wine.winery} • ${wine.vintage || 'NV'}`
              : `${wine.gi} • ${wine.vintage || 'NV'}`
            const headlineText = hasCuvee ? wine.name : wine.winery
            const isEditing = editingLogId === entry.id

            return (
              <motion.div
                key={entry.id}
                layout
                whileHover={{ y: -3 }}
                className="theme-card rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div
                  className={`h-2.5 w-full ${theme.accentBar} border-b-2 border-[var(--border-ink)]`}
                />

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Top Row: Style Badge + Verdict Stamp + Date */}
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          style={{ fontFamily: 'var(--font-mono)' }}
                          className={`text-[11px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full border-2 border-[#1C241B] ${theme.pill}`}
                        >
                          {theme.label}
                        </span>

                        {entry.buyAgain === 'REBUY' && (
                          <span
                            style={{ fontFamily: 'var(--font-mono)' }}
                            className="inline-flex items-center gap-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border-2 border-[#1C241B] bg-[#C8D63E] text-[#1C241B]"
                          >
                            <ThumbsUp size={10} /> RE-BUY
                          </span>
                        )}

                        {entry.buyAgain === 'PASS' && (
                          <span
                            style={{ fontFamily: 'var(--font-mono)' }}
                            className="inline-flex items-center gap-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border-2 border-[#1C241B] bg-[#C93B2B] text-[#FFFDF9]"
                          >
                            <ThumbsDown size={10} /> PASS
                          </span>
                        )}
                      </div>

                      <span
                        style={{ fontFamily: 'var(--font-mono)' }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#1C241B] text-[#D4E44A] text-[10px] font-bold shrink-0"
                      >
                        <Calendar size={10} />
                        {formatPopDate(entry.poppedAt)}
                      </span>
                    </div>

                    <div className="mt-3">
                      <p
                        style={{ fontFamily: 'var(--font-mono)' }}
                        className="text-xs uppercase tracking-wider opacity-75 font-bold"
                      >
                        {eyebrowText}
                      </p>
                      <h3
                        style={{ fontFamily: 'var(--font-display)' }}
                        className="text-2xl font-black mt-0.5 leading-tight"
                      >
                        {headlineText}
                      </h3>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#D4E44A]/30 border border-[var(--border-ink)]">
                        <Globe2 size={12} /> {wine.gi}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md theme-recessed">
                        {wine.grapeVariety}
                      </span>
                      {entry.rating && (
                        <span
                          style={{ fontFamily: 'var(--font-mono)' }}
                          className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#1C241B] text-[#F6F1E6]"
                        >
                          {entry.rating}/100
                        </span>
                      )}
                      {entry.pricePaid !== null &&
                        entry.pricePaid !== undefined && (
                          <span
                            style={{ fontFamily: 'var(--font-mono)' }}
                            className="text-xs font-bold px-2 py-0.5 rounded-md theme-recessed"
                          >
                            ${entry.pricePaid}
                          </span>
                        )}
                    </div>

                    {/* Tasting Note Block */}
                    {entry.tastingNotes && !isEditing && (
                      <div className="mt-3 p-3 rounded-xl theme-recessed text-xs font-medium italic">
                        &ldquo;{entry.tastingNotes}&rdquo;
                      </div>
                    )}

                    {/* Inline Tasting Ticket Editor */}
                    {isEditing && (
                      <div className="mt-3 p-3.5 rounded-2xl theme-recessed space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span
                            style={{ fontFamily: 'var(--font-mono)' }}
                            className="text-[10px] font-bold uppercase"
                          >
                            Update Tasting Ticket
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingLogId(null)}
                            className="opacity-60 hover:opacity-100 cursor-pointer"
                          >
                            <X size={14} />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setEditBuyAgain(
                                editBuyAgain === 'REBUY' ? null : 'REBUY'
                              )
                            }
                            className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-bold border-2 border-[#1C241B] cursor-pointer ${
                              editBuyAgain === 'REBUY'
                                ? 'bg-[#C8D63E] text-[#1C241B]'
                                : 'theme-card opacity-65'
                            }`}
                          >
                            <ThumbsUp size={12} /> Re-Buy
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditBuyAgain(
                                editBuyAgain === 'PASS' ? null : 'PASS'
                              )
                            }
                            className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-bold border-2 border-[#1C241B] cursor-pointer ${
                              editBuyAgain === 'PASS'
                                ? 'bg-[#C93B2B] text-[#FFFDF9]'
                                : 'theme-card opacity-65'
                            }`}
                          >
                            <ThumbsDown size={12} /> Pass
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            min={50}
                            max={100}
                            value={editRating}
                            onChange={(e) => setEditRating(e.target.value)}
                            placeholder="Score / 100"
                            className="theme-input px-2.5 py-1.5 rounded-lg text-xs font-bold"
                          />
                          <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            placeholder="Price ($)"
                            className="theme-input px-2.5 py-1.5 rounded-lg text-xs font-bold"
                          />
                        </div>

                        <input
                          type="text"
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          placeholder="Tasting note..."
                          className="w-full theme-input px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                        />

                        <button
                          type="button"
                          onClick={() => handleSaveTicket(entry.id)}
                          className="retro-btn w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#C8D63E] text-[#1C241B] text-xs font-bold cursor-pointer"
                        >
                          <Check size={13} /> Save Ticket
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="my-4 border-t-2 border-dashed border-[var(--border-ink)] opacity-25" />

                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{ fontFamily: 'var(--font-mono)' }}
                      className="flex items-center gap-1 text-xs font-bold opacity-85 truncate"
                    >
                      <MapPin size={14} className="text-[#E04F33] shrink-0" />
                      FROM {entry.previousSlot || 'UNASSIGNED'}
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          isEditing
                            ? setEditingLogId(null)
                            : startEditing(entry)
                        }
                        className="retro-btn flex items-center gap-1 rounded-xl theme-recessed px-2.5 py-1.5 text-xs font-bold cursor-pointer"
                      >
                        <FileEdit size={13} />
                        {entry.tastingNotes || entry.rating
                          ? 'Edit Ticket'
                          : '+ Ticket'}
                      </button>

                      <button
                        type="button"
                        onClick={() => unpopLogEntry(entry.id)}
                        className="retro-btn flex items-center gap-1 rounded-xl bg-[#C8D63E] text-[#1C241B] px-2.5 py-1.5 text-xs font-bold cursor-pointer"
                      >
                        <RotateCcw size={13} />
                        Unpop
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Fallback section for any 0-qty bottles zeroed out manually via Spreadsheet */}
      {unloggedEmptyWines.length > 0 && (
        <div className="mt-12">
          <h3
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-xl font-black mb-4"
          >
            Finished Bottles (Zeroed via Spreadsheet)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {unloggedEmptyWines.map((wine) => (
              <div
                key={wine.id}
                className="theme-card rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p
                    style={{ fontFamily: 'var(--font-mono)' }}
                    className="text-[11px] uppercase font-bold opacity-70"
                  >
                    {wine.gi} • {wine.vintage || 'NV'}
                  </p>
                  <p
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="font-black text-lg"
                  >
                    {wine.name ? `${wine.winery} ${wine.name}` : wine.winery}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => unpopCork(wine.id)}
                  className="retro-btn flex items-center gap-1 rounded-xl bg-[#C8D63E] text-[#1C241B] px-3 py-1.5 text-xs font-bold cursor-pointer shrink-0"
                >
                  <RotateCcw size={13} />
                  Restore (+1)
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
