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

  // Flex-wrap ensures boxes sit side-by-side neatly instead of stretching 100% wide
  return (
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
          </div>

          {/* pt-24 and -mt-24 prevent the hover tooltips from getting cut off by the overflow box */}
          <div className="overflow-x-auto pt-24 -mt-24 pb-6 px-2 -mx-2">
            <div
              className="grid gap-2 sm:gap-3 min-w-max mt-24"
              style={{
                gridTemplateColumns: `repeat(${unit.cols}, minmax(40px, 1fr))`,
              }}
            >
              {Array.from({ length: unit.rows }).map((_, rowIndex) => {
                const rowLetter = String.fromCharCode(65 + rowIndex)

                return Array.from({ length: unit.cols }).map((_, colIndex) => {
                  const colNum = colIndex + 1
                  const slotId =
                    unit.prefix === 'MAIN'
                      ? `${rowLetter}${colNum}`
                      : `${unit.prefix}-${rowLetter}${colNum}`

                  const bottle = occupiedSlots.get(slotId)
                  const isEmpty = !bottle
                  const isSelected = selectedSlots.includes(slotId)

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

                  const colorClass =
                    badgeStyles[bottle.color] || badgeStyles.Red
                  
                  return (
                    <div key={slotId} className="group relative">
                      {/* The Bottle Dot */}
                      <div
                        className={`
                          aspect-square w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-[#1C241B] 
                          shadow-[2px_2px_0px_0px_#1C241B] cursor-help transition-transform hover:scale-110 opacity-90
                          ${colorClass}
                        `}
                      />

                      {/* Custom Hover Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-52 p-3.5 bg-[#1C241B] text-[#FFFDF9] text-center rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 border-2 border-[var(--border-ink)]">
                        <p style={{ fontFamily: 'var(--font-mono)' }} className="text-[10px] font-bold text-[#D4E44A] uppercase tracking-wider mb-1.5">
                          Slot {slotId}
                        </p>
                        <p style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-black leading-tight truncate">
                          {bottle.winery}
                        </p>
                        {bottle.name && (
                          <p className="text-xs font-bold truncate opacity-90 mt-0.5 italic">
                            {bottle.name}
                          </p>
                        )}
                        <p className="text-xs font-semibold truncate opacity-90 mt-0.5">
                          {bottle.grapeVariety}
                        </p>
                        <p className="text-[11px] font-medium opacity-75 mt-1.5 border-t border-white/20 pt-1.5">
                          {bottle.vintage || 'NV'} • {bottle.color}
                        </p>
                        
                        {/* Downward pointing triangle */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-[#1C241B]" />
                      </div>
                    </div>
                  )
                })
              })}
            </div>
          </div>
        </div>
      ))}

      {/* Add Box Button UI */}
      <div className="theme-card p-5 sm:p-8 rounded-3xl w-fit shrink-0 flex flex-col items-center justify-center border-dashed opacity-80 hover:opacity-100 transition-opacity min-h-[220px]">
        <div className="w-16 h-16 rounded-full bg-[#1C241B] text-[#F6F1E6] flex items-center justify-center mb-4 shadow-inner">
          <PackagePlus size={28} />
        </div>
        <p style={{ fontFamily: 'var(--font-display)' }} className="text-xl font-black mb-1">
          Need more space?
        </p>
        <p className="text-xs font-medium opacity-70 mb-5 text-center max-w-[170px]">
          Add an overflow box to your cellar.
        </p>
        <div className="flex flex-col gap-2.5 w-full">
          <form action={addStorageBox} className="w-full">
            <button
              type="submit"
              className="retro-btn w-full bg-[#C8D63E] text-[#1C241B] px-4 py-2 rounded-xl font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Plus size={14} /> 12-Bottle Box (4×3)
            </button>
          </form>
          <form action={addHalfDozenBox} className="w-full">
            <button
              type="submit"
              className="retro-btn w-full bg-[#E04F33] text-[#FFFDF9] px-4 py-2 rounded-xl font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Plus size={14} /> 6-Bottle Box (3×2)
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
