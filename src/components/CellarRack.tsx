'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Wine as WineIcon,
  Sparkles,
  ArrowRight,
  X,
  PlusCircle,
  PackagePlus,
  Settings2,
  Trash2,
  Check,
} from 'lucide-react'
import {
  popCork,
  moveBottle,
  addStandardBox,
  updateStorageUnit,
  deleteStorageUnit,
} from '@/app/actions'

type WineItem = {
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

type StorageUnitItem = {
  id: number
  name: string
  prefix: string
  rows: number
  cols: number
  isPermanent: boolean
}

const capsuleColors: Record<string, string> = {
  Red: 'bg-gradient-to-br from-rose-500 to-rose-900 border-rose-400 shadow-rose-950/60',
  White: 'bg-gradient-to-br from-amber-300 to-amber-700 border-amber-200 shadow-amber-950/60',
  Rosé: 'bg-gradient-to-br from-pink-400 to-pink-800 border-pink-300 shadow-pink-950/60',
  Orange: 'bg-gradient-to-br from-orange-400 to-orange-800 border-orange-300 shadow-orange-950/60',
  Sparkling: 'bg-gradient-to-br from-emerald-400 to-emerald-800 border-emerald-200 shadow-emerald-950/60',
}

const getRowLabel = (index: number) => String.fromCharCode(65 + index)

export default function CellarRack({
  wines,
  units,
}: {
  wines: WineItem[]
  units: StorageUnitItem[]
}) {
  const [selectedSlot, setSelectedSlot] = useState<string | null>('A1')
  const [editingUnitId, setEditingUnitId] = useState<number | null>(null)

  const activeWines = wines.filter((w) => w.quantity > 0)

  // Map normalized slot coordinates (e.g. "A1" or "BOX1-A1") to bottles
  const slotMap = new Map<string, WineItem>()
  activeWines.forEach((wine) => {
    if (wine.location) {
      const normalized = wine.location.trim().toUpperCase().replace(/^RACK\s+/i, '')
      slotMap.set(normalized, wine)
    }
  })

  // Build the set of all valid coordinates across the 5x8 rack and all 4x3 boxes
  const allValidCoords = new Set<string>()
  units.forEach((unit) => {
    for (let r = 0; r < unit.rows; r++) {
      const rowLetter = getRowLabel(r)
      for (let c = 1; c <= unit.cols; c++) {
        const coord =
          unit.prefix === 'MAIN' ? `${rowLetter}${c}` : `${unit.prefix}-${rowLetter}${c}`
        allValidCoords.add(coord)
      }
    }
  })

  const selectedWine = selectedSlot ? slotMap.get(selectedSlot) : null

  const unassignedWines = activeWines.filter((w) => {
    const loc = (w.location || '').trim().toUpperCase().replace(/^RACK\s+/i, '')
    return !allValidCoords.has(loc)
  })

  const prefillQuickAdd = (slot: string) => {
    const input = document.querySelector<HTMLInputElement>('input[name="location"]')
    if (input) {
      input.value = slot
      input.focus()
      input.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const mainRack = units.find((u) => u.isPermanent) || units[0]
  const boxes = units.filter((u) => u.id !== mainRack?.id)

  const renderUnitGrid = (unit: StorageUnitItem, isCompactBox: boolean) => {
    const isEditing = editingUnitId === unit.id
    const rowIndices = Array.from({ length: unit.rows }, (_, i) => i)
    const colNumbers = Array.from({ length: unit.cols }, (_, i) => i + 1)

    return (
      <div
        key={unit.id}
        className="bg-zinc-950/90 p-5 rounded-2xl border border-zinc-800/80 shadow-inner flex flex-col justify-between"
      >
        <div>
          {/* Unit Header & Edit Toggle */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-base">{unit.name}</h3>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-zinc-900 text-zinc-400 border border-zinc-800">
                  {unit.rows}×{unit.cols} ({unit.rows * unit.cols} slots)
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setEditingUnitId(isEditing ? null : unit.id)}
              className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 cursor-pointer"
            >
              <Settings2 size={13} />
              {isEditing ? 'Close' : 'Dimensions'}
            </button>
          </div>

          {/* Inline Dimension & Name Editor */}
          <AnimatePresence>
            {isEditing && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                action={async (formData) => {
                  await updateStorageUnit(formData)
                  setEditingUnitId(null)
                }}
                className="mb-4 p-3 rounded-xl bg-zinc-900/90 border border-zinc-700/80 flex flex-wrap items-end gap-3 overflow-hidden"
              >
                <input type="hidden" name="id" value={unit.id} />
                <div className="flex-1 min-w-[110px]">
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                    Name
                  </label>
                  <input
                    name="name"
                    defaultValue={unit.name}
                    className="w-full bg-zinc-950 px-2.5 py-1.5 rounded-lg border border-zinc-800 text-xs text-white"
                  />
                </div>
                <div className="w-16">
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                    Rows
                  </label>
                  <input
                    name="rows"
                    type="number"
                    min={1}
                    max={20}
                    defaultValue={unit.rows}
                    className="w-full bg-zinc-950 px-2.5 py-1.5 rounded-lg border border-zinc-800 text-xs text-white font-mono"
                  />
                </div>
                <div className="w-16">
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                    Cols
                  </label>
                  <input
                    name="cols"
                    type="number"
                    min={1}
                    max={20}
                    defaultValue={unit.cols}
                    className="w-full bg-zinc-950 px-2.5 py-1.5 rounded-lg border border-zinc-800 text-xs text-white font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  <Check size={13} /> Save
                </button>
                {!unit.isPermanent && (
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteStorageUnit(unit.id)
                      setEditingUnitId(null)
                    }}
                    className="flex items-center gap-1 bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-800/60 text-xs px-2.5 py-1.5 rounded-lg cursor-pointer"
                  >
                    <Trash2 size={13} /> Delete Box
                  </button>
                )}
              </motion.form>
            )}
          </AnimatePresence>

          {/* 2D Slot Matrix */}
          <div className="overflow-x-auto pb-1">
            <div className={isCompactBox ? 'min-w-[220px]' : 'min-w-[540px]'}>
              <div className="space-y-2.5">
                {rowIndices.map((rIdx) => {
                  const rowLetter = getRowLabel(rIdx)
                  return (
                    <div key={rowLetter} className="flex items-center gap-2.5">
                      <div className="w-6 text-right font-mono text-xs font-bold text-zinc-500 shrink-0">
                        {rowLetter}
                      </div>
                      <div
                        className="grid gap-2.5 flex-1"
                        style={{
                          gridTemplateColumns: `repeat(${unit.cols}, minmax(42px, 1fr))`,
                        }}
                      >
                        {colNumbers.map((col) => {
                          const shortCoord = `${rowLetter}${col}`
                          const fullCoord =
                            unit.prefix === 'MAIN'
                              ? shortCoord
                              : `${unit.prefix}-${shortCoord}`
                          const bottle = slotMap.get(fullCoord)
                          const isSelected = selectedSlot === fullCoord
                          const capsuleClass = bottle
                            ? capsuleColors[bottle.color] || capsuleColors.Red
                            : ''

                          return (
                            <motion.button
                              key={fullCoord}
                              type="button"
                              whileHover={{ scale: 1.07 }}
                              whileTap={{ scale: 0.94 }}
                              onClick={() => setSelectedSlot(fullCoord)}
                              className={`relative aspect-square max-w-[68px] w-full mx-auto rounded-full flex flex-col items-center justify-center transition-all cursor-pointer ${
                                bottle
                                  ? `border-2 shadow-lg ${capsuleClass}`
                                  : 'bg-zinc-900/90 border border-dashed border-zinc-800 hover:border-zinc-600 text-zinc-500'
                              } ${
                                isSelected
                                  ? 'ring-2 ring-white ring-offset-2 ring-offset-zinc-950 scale-105'
                                  : ''
                              }`}
                            >
                              {bottle ? (
                                <>
                                  <span className="w-3/5 h-3/5 rounded-full border border-white/30 bg-black/25 flex items-center justify-center text-[11px] font-bold text-white shadow-inner">
                                    {shortCoord}
                                  </span>
                                  {bottle.quantity > 1 && (
                                    <span className="absolute -top-1 -right-1 bg-zinc-950 text-white border border-zinc-700 text-[10px] font-mono font-bold px-1.5 rounded-full">
                                      {bottle.quantity}x
                                    </span>
                                  )}
                                </>
                              ) : (
                                <span className="text-[11px] font-mono">{shortCoord}</span>
                              )}
                            </motion.button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <section className="mb-12 rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles size={18} className="text-amber-400" />
            Cellar & Box Matrix
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Click any slot to inspect or assign a bottle, or click Dimensions on any unit to resize
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Color Legend */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-300">
            {Object.keys(capsuleColors).map((color) => (
              <span key={color} className="flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded-full border ${capsuleColors[color]}`} />
                {color}
              </span>
            ))}
          </div>

          {/* 1-Click Add 4x3 Box Button */}
          <button
            type="button"
            onClick={() => addStandardBox()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-semibold text-amber-200 transition-colors cursor-pointer"
          >
            <PackagePlus size={15} />
            + Add 4×3 Box
          </button>
        </div>
      </div>

      {/* Main 5x8 Rack */}
      {mainRack && <div className="mb-6">{renderUnitGrid(mainRack, false)}</div>}

      {/* Varying Number of 4x3 Boxes */}
      {boxes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {boxes.map((box) => renderUnitGrid(box, true))}
        </div>
      )}

      {/* Interactive Slot Inspector Drawer */}
      <AnimatePresence mode="wait">
        {selectedSlot && (
          <motion.div
            key={selectedSlot}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-6 rounded-2xl bg-zinc-950 border border-zinc-800 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          >
            {selectedWine ? (
              <>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-zinc-800 font-mono text-xs font-bold text-amber-400">
                      SLOT {selectedSlot}
                    </span>
                    <span className="text-xs uppercase tracking-wider text-zinc-400">
                      {selectedWine.winery} • {selectedWine.vintage || 'NV'}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">
                    {selectedWine.name}{' '}
                    <span className="text-sm font-normal text-zinc-400">
                      — {selectedWine.grapeVariety} ({selectedWine.styleCategory})
                    </span>
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-end md:self-center">
                  <button
                    type="button"
                    onClick={() => moveBottle(selectedWine.id, 'Unassigned')}
                    className="px-3 py-1.5 rounded-xl border border-zinc-700 hover:bg-zinc-800 text-xs text-zinc-300 cursor-pointer"
                  >
                    Remove from Slot
                  </button>
                  <button
                    type="button"
                    onClick={() => popCork(selectedWine.id)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
                  >
                    <WineIcon size={14} />
                    Pop a Cork ({selectedWine.quantity} left)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSlot(null)}
                    className="p-1.5 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-700 font-mono text-xs font-bold text-zinc-300">
                      SLOT {selectedSlot} — EMPTY
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    Assign an unslotted bottle below, or stash a new bottle directly into{' '}
                    <span className="text-white font-mono">{selectedSlot}</span>.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
                  {unassignedWines.slice(0, 3).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => moveBottle(w.id, selectedSlot)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs text-zinc-200 cursor-pointer"
                    >
                      Place {w.winery} {w.name}
                      <ArrowRight size={12} />
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => prefillQuickAdd(selectedSlot)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-xs font-semibold text-amber-200 cursor-pointer"
                  >
                    <PlusCircle size={14} />
                    Stash New in {selectedSlot}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
