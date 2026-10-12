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
} from 'lucide-react'
import { unpopLogEntry, unpopCork } from '@/app/actions'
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

  const filteredLogs = useMemo(() => {
    const q = normalizeGiSearch(search)
    return logs.filter((entry) => {
      const w = entry.wine
      if (colorFilter !== 'ALL' && w.color !== colorFilter) return false
      if (!q) return true
      const hay = normalizeGiSearch(
        `${w.winery} ${w.name || ''} ${w.gi} ${w.grapeVariety} ${
          w.styleCategory
        } ${w.vintage || ''} ${entry.previousSlot || ''}`
      )
      return hay.includes(q)
    })
  }, [logs, search, colorFilter])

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
      <div className="mb-8 theme-card rounded-3xl p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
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
            placeholder="Search popped bottles, GI, grape..."
            className="theme-input pl-9 pr-4 py-2 rounded-xl text-xs font-semibold w-full md:w-72"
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
            No Popped Corks Yet
          </p>
          <p className="text-xs opacity-75 mt-1 font-medium">
            Whenever you click Pop on a bottle in your cellar, it will be
            archived here with its date and original cubby coordinate.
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
                    <div className="flex justify-between items-start gap-2">
                      <span
                        style={{ fontFamily: 'var(--font-mono)' }}
                        className={`text-[11px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full border-2 border-[#1C241B] ${theme.pill}`}
                      >
                        {theme.label}
                      </span>

                      <span
                        style={{ fontFamily: 'var(--font-mono)' }}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#1C241B] text-[#D4E44A] text-[11px] font-bold"
                      >
                        <Calendar size={11} />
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
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-md theme-recessed opacity-85">
                        {wine.styleCategory}
                      </span>
                    </div>
                  </div>

                  <div className="my-4 border-t-2 border-dashed border-[var(--border-ink)] opacity-25" />

                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{ fontFamily: 'var(--font-mono)' }}
                      className="flex items-center gap-1 text-xs font-bold opacity-85"
                    >
                      <MapPin size={14} className="text-[#E04F33]" />
                      FROM {entry.previousSlot || 'UNASSIGNED'}
                    </span>

                    <button
                      type="button"
                      onClick={() => unpopLogEntry(entry.id)}
                      className="retro-btn flex items-center gap-1.5 rounded-xl bg-[#C8D63E] text-[#1C241B] px-3 py-1.5 text-xs font-bold cursor-pointer"
                    >
                      <RotateCcw size={13} />
                      Unpop to Slot
                    </button>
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
