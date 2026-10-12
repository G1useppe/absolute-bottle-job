'use client'

import { motion } from 'framer-motion'
import { Wine as WineIcon, MapPin, Globe2, RotateCcw, Clock } from 'lucide-react'
import { popCork, unpopCork } from '@/app/actions'
import { getMaturityInfo } from '@/lib/maturity'

type WineProps = {
  id: number
  winery: string
  name: string | null
  gi: string
  grapeVariety: string
  styleCategory: string
  vintage: number | null
  drinkFrom?: number | null
  drinkUntil?: number | null
  quantity: number
  location: string | null
  color: string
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

export default function WineCard({ wine }: { wine: WineProps }) {
  const theme = badgeStyles[wine.color] || badgeStyles.Red
  const maturity = getMaturityInfo(wine)
  const hasCuvee = Boolean(wine.name && wine.name.trim().length > 0)

  const eyebrowText = hasCuvee
    ? `${wine.winery} • ${wine.vintage || 'NV'}`
    : `${wine.gi} • ${wine.vintage || 'NV'}`
  const headlineText = hasCuvee ? wine.name : wine.winery

  const slots = (wine.location || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)

  const formattedLocation =
    slots.length === 0
      ? 'UNASSIGNED'
      : slots.length <= 3
      ? slots.join(', ')
      : `${slots.slice(0, 3).join(', ')} +${slots.length - 3} more`

  return (
    <motion.div
      layout
      whileHover={{ y: -3 }}
      className="theme-card rounded-2xl overflow-hidden flex flex-col justify-between"
    >
      <div className={`h-2.5 w-full ${theme.accentBar} border-b-2 border-[var(--border-ink)]`} />

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                style={{ fontFamily: 'var(--font-mono)' }}
                className={`text-[11px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full border-2 border-[#1C241B] ${theme.pill}`}
              >
                {theme.label}
              </span>

              <span
                style={{ fontFamily: 'var(--font-mono)' }}
                title={`Drinking window: ${maturity.windowText}`}
                className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border-2 border-[#1C241B] ${maturity.badgeClass}`}
              >
                <Clock size={10} />
                {maturity.shortLabel} ({maturity.windowText})
              </span>
            </div>

            <span
              style={{ fontFamily: 'var(--font-mono)' }}
              className="px-2.5 py-0.5 rounded-lg bg-[#1C241B] text-[#F6F1E6] text-xs font-bold border border-[#1C241B] shrink-0"
            >
              {wine.quantity}x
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
            title={wine.location || 'Unassigned'}
            className="flex items-center gap-1 text-xs font-bold truncate"
          >
            <MapPin size={14} className="text-[#E04F33] shrink-0" />
            <span className="truncate">{formattedLocation}</span>
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => unpopCork(wine.id)}
              title="Unpop a cork (+1 bottle & restore slot)"
              className="retro-btn flex items-center gap-1 rounded-xl theme-recessed px-2.5 py-1.5 text-xs font-bold cursor-pointer"
            >
              <RotateCcw size={13} />
              Unpop
            </button>

            <button
              type="button"
              disabled={wine.quantity <= 0}
              onClick={() => popCork(wine.id)}
              className="retro-btn flex items-center gap-1.5 rounded-xl bg-[#E04F33] text-[#FFFDF9] px-3 py-1.5 text-xs font-bold disabled:opacity-35 cursor-pointer"
            >
              <WineIcon size={14} />
              Pop
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
