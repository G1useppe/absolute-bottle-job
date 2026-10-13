'use client'

import { Plus } from 'lucide-react'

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
    <div className="space-y-12">
      {units.map((unit) => (
        <div key={unit.id} className="theme-card p-5 sm:p-8 rounded-3xl">
          <div className="mb-6 border-b-2 border-[var(--border-ink)] pb-3">
            <h3
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-2xl font-black"
            >
              {unit.name}
            </h3>
            <p
              style={{ fontFamily: 'var(--font-mono)' }}
              className="text-xs font-bold opacity-60 uppercase tracking-wider"
            >
              {unit.cols} WIDE × {unit.rows} HIGH
            </p>
          </div>

          <div className="overflow-x-auto pb-4">
            <div
              className="grid gap-2 sm:gap-3 min-w-max"
              style={{
                gridTemplateColumns: `repeat(${unit.cols}, minmax(40px, 1fr))`,
              }}
            >
              {Array.from({ length: unit.rows }).map((_, rowIndex) => {
                const rowLetter = String.fromCharCode(65 + rowIndex) // A, B, C...

                return Array.from({ length: unit.cols }).map((_, colIndex) => {
                  const colNum = colIndex + 1
                  const slotId =
                    unit.prefix === 'MAIN'
                      ? `${rowLetter}${colNum}`
                      : `${unit.prefix}-${rowLetter}${colNum}`

                  const bottle = occupiedSlots.get(slotId)
                  const isEmpty = !bottle
                  const isSelected = selectedSlots.includes(slotId)

                  // 1. Render an Empty / Clickable Slot
                  if (isEmpty) {
                    return (
                      <button
                        key={slotId}
                        type="button"
                        disabled={!isStashing}
                        onClick={() =>
                          isStashing && onSlotSelect && onSlotSelect(slotId)
                        }
                        title={
                          isStashing
                            ? `Select ${slotId}`
                            : `Empty Slot: ${slotId}`
                        }
                        className={`
                          relative aspect-square w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 transition-all flex items-center justify-center
                          ${
                            isStashing
                              ? 'cursor-pointer hover:border-[#E04F33] hover:opacity-100 opacity-50'
                              : 'cursor-default border-[var(--border-ink)] opacity-20'
                          }
                          ${
                            isSelected
                              ? 'bg-[#E04F33] border-[#E04F33] scale-110 shadow-lg opacity-100'
                              : ''
                          }
                        `}
                      >
                        {isSelected && (
                          <Plus size={16} className="text-[#FFFDF9]" />
                        )}
                      </button>
                    )
                  }

                  // 2. Render an Occupied Wine Slot
                  const colorClass =
                    badgeStyles[bottle.color] || badgeStyles.Red
                  return (
                    <div
                      key={slotId}
                      title={`${bottle.winery} ${bottle.name || ''} - ${slotId}`}
                      className={`
                        aspect-square w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-[#1C241B] 
                        shadow-[2px_2px_0px_0px_#1C241B] cursor-help transition-transform hover:scale-110 opacity-90
                        ${colorClass}
                      `}
                    />
                  )
                })
              })}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
