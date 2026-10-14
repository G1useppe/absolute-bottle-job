'use client'

import { Plus, PackagePlus } from 'lucide-react'
import { addStorageBox, addHalfDozenBox } from '@/app/actions'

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

type StorageUnit = {
  id: number
  name: string
  prefix: string
  rows: number
  cols: number
  isPermanent: boolean
}

type CellarRackProps = {
  wines: WineItem[]
  units: StorageUnit[]
  isStashing?: boolean
  stashMode?: 'NONE' | 'SINGLE' | 'MULTIPLE'
  selectedSlots?: string[]
  onSlotSelect?: (slotId: string) => void
}

const badgeStyles: Record<string, string> = {
  Red: 'bg-[#C93B2B]',
  White: 'bg-[#E9B842]',
  Rosé: 'bg-[#F0788C]',
  Orange: 'bg-[#E87A2E]',
  Sparkling: 'bg-[#C8D63E]',
}

export default function CellarRack({
  wines,
  units,
  isStashing = false,
  stashMode = 'NONE',
  selectedSlots = [],
  onSlotSelect,
}: CellarRackProps) {
  // Map out where every bottle is located
  const occupiedSlots = new Map<string, WineItem>()
  wines.forEach((wine) => {
    if (wine.location && wine.quantity > 0) {
      const slots = wine.location.split(',').map((s) => s.trim())
      slots.forEach((slot) => {
        if (slot) occupiedSlots.set(slot, wine)
      })
    }
  })

  return (
    // Flex-wrap ensures boxes sit side-by-side neatly instead of stretching 100% wide
    <div className="flex flex-wrap items-start gap-6 sm:gap-8">
      {units.map((unit) => (
        <div key={unit.id} className="theme-card p-5 sm:p-8 rounded-3xl w-fit shrink-0">
          <div className="mb-4 border-b-2 border-[var(--border-ink)] pb-3">
            <h3
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-2xl font-black"
            >
              {unit.name}
            </h3>
            <p
              style={{ fontFamily: 'var(--font-mono)' }}
              className="text-xs font-bold opacity-60 uppercase tracking-wider mt-1"
            >
              {unit.cols} WIDE × {unit.rows} HIGH
            </p>
