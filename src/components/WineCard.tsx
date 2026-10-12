'use client'

import { motion } from 'framer-motion'
import { Wine as WineIcon, MapPin } from 'lucide-react'
import { popCork } from '@/app/actions'

type WineProps = {
  id: number
  winery: string
  name: string
  grapeVariety: string
  styleCategory: string
  vintage: number | null
  quantity: number
  location: string | null
  color: string
}

const colorStyles: Record<string, string> = {
  Red: 'border-rose-500/40 bg-rose-950/20 text-rose-200',
  White: 'border-amber-400/40 bg-amber-950/20 text-amber-200',
  Rosé: 'border-pink-400/40 bg-pink-950/20 text-pink-200',
  Orange: 'border-orange-500/40 bg-orange-950/20 text-orange-200',
  Sparkling: 'border-emerald-400/40 bg-emerald-950/20 text-emerald-200',
}

export default function WineCard({ wine }: { wine: WineProps }) {
  const cardStyle = colorStyles[wine.color] || colorStyles.Red

  return (
    <motion.div
      layout
      whileHover={{ y: -4, scale: 1.01 }}
      className={`relative rounded-2xl border p-5 backdrop-blur-md transition-colors ${cardStyle}`}
    >
      <div className="flex justify-between items-start gap-2">
        <div>
          <span className="text-xs uppercase tracking-wider opacity-75">
            {wine.winery} • {wine.vintage || 'NV'}
          </span>
          <h3 className="text-xl font-bold text-white mt-1">{wine.name}</h3>
          <p className="text-sm opacity-85">
            {wine.grapeVariety} <span className="opacity-60">({wine.styleCategory})</span>
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-black/40 text-sm font-mono font-bold text-white">
          {wine.quantity}x
        </span>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <span className="flex items-center gap-1 text-xs opacity-75">
          <MapPin size={14} /> {wine.location || 'Unassigned'}
        </span>

        <motion.button
          whileTap={{ scale: 0.92 }}
          disabled={wine.quantity <= 0}
          onClick={() => popCork(wine.id)}
          className="flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-30 cursor-pointer"
        >
          <WineIcon size={14} />
          Pop a Cork
        </motion.button>
      </div>
    </motion.div>
  )
}
