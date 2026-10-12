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
        `${w.winery}${w.name || ''} ${w.gi}${w.grapeVariety} ${           w.styleCategory         }${w.vintage || ''} ${entry.previousSlot \vert{}\vert{} ''}${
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
              className={`retro-btn px
