'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Wine as WineIcon,
  MapPin,
  Globe2,
  RotateCcw,
  Clock,
  ThumbsUp,
  ThumbsDown,
  X,
  Check,
} from 'lucide-react'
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
  const [showTicket, setShowTicket] = useState(false)
  const [buyAgain, setBuyAgain] = useState<'REBUY' | 'PASS' | null>('REBUY')
  const [rating, setRating] = useState('')
  const [pricePaid, setPricePaid] = useState('')
  const [tastingNotes, setTastingNotes] = useState('')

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

  const handleConfirmPopWithTicket = async () => {
    await popCork(wine.id, undefined, {
      rating: rating ? Number(rating) : null,
      pricePaid: pricePaid ? Number(pricePaid) : null,
      tastingNotes,
      buyAgain,
    })
    setShowTicket(false)
    setRating('')
    setPricePaid('')
    setTastingNotes('')
  }

  const handleQuickSkipPop = async () => {
    await popCork(wine.id)
    setShowTicket(false)
  }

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
              onClick={() => setShowTicket(!showTicket)}
              className="retro-btn flex items-center gap-1.5 rounded-xl bg-[#E04F33] text-[#FFFDF9] px-3 py-1.5 text-xs font-bold disabled:opacity-35 cursor-pointer"
            >
              <WineIcon size={14} />
              Pop
            </button>
          </div>
        </div>

        {/* Slide-Down Tasting Ticket on Cork Pop */}
        <AnimatePresence>
          {showTicket && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-4 p-3.5 rounded-2xl theme-recessed space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    style={{ fontFamily: 'var(--font-mono)' }}
                    className="text-[11px] font-bold uppercase tracking-wider"
                  >
                    Tasting Ticket (Optional)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowTicket(false)}
                    className="opacity-60 hover:opacity-100 cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Re-Buy / Pass Stamp Selector */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setBuyAgain(buyAgain === 'REBUY' ? null : 'REBUY')
                    }
                    className={`flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-bold border-2 border-[#1C241B] cursor-pointer transition-all ${
                      buyAgain === 'REBUY'
                        ? 'bg-[#C8D63E] text-[#1C241B] shadow-[2px_2px_0px_0px_#1C241B]'
                        : 'theme-card opacity-65'
                    }`}
                  >
                    <ThumbsUp size={13} />
                    Re-Buy
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setBuyAgain(buyAgain === 'PASS' ? null : 'PASS')
                    }
                    className={`flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-bold border-2 border-[#1C241B] cursor-pointer transition-all ${
                      buyAgain === 'PASS'
                        ? 'bg-[#C93B2B] text-[#FFFDF9] shadow-[2px_2px_0px_0px_#1C241B]'
                        : 'theme-card opacity-65'
                    }`}
                  >
                    <ThumbsDown size={13} />
                    Pass
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={50}
                    max={100}
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    placeholder="Score / 100"
                    className="theme-input px-2.5 py-1.5 rounded-xl text-xs font-bold"
                  />
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={pricePaid}
                    onChange={(e) => setPricePaid(e.target.value)}
                    placeholder="Price ($)"
                    className="theme-input px-2.5 py-1.5 rounded-xl text-xs font-bold"
                  />
                </div>

                <input
                  type="text"
                  value={tastingNotes}
                  onChange={(e) => setTastingNotes(e.target.value)}
                  placeholder="Quick tasting note (e.g. Dark cherry, cedar, decant 1hr)..."
                  className="w-full theme-input px-2.5 py-1.5 rounded-xl text-xs font-semibold"
                />

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleQuickSkipPop}
                    className="retro-btn px-2.5 py-1.5 rounded-xl theme-card text-[11px] font-bold cursor-pointer"
                  >
                    Quick Pop (Skip)
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmPopWithTicket}
                    className="retro-btn flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-[#E04F33] text-[#FFFDF9] text-xs font-bold cursor-pointer"
                  >
                    <Check size={14} />
                    Log &amp; Pop Cork
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
