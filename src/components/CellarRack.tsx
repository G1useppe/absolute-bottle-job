'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wine as WineIcon, Sparkles, ArrowRight, X, PlusCircle } from 'lucide-react'
import { popCork, moveBottle } from '@/app/actions'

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

const ROWS = ['A', 'B', 'C', 'D']
const COLS = [1, 2, 3, 4, 5, 6, 7, 8]

const capsuleColors: Record<string, string> = {
  Red: 'bg-gradient-to-br from-rose-500 to-rose-900 border-rose-400 shadow-rose-950/60',
  White: 'bg-gradient-to-br from-amber-300 to-amber-700 border-amber-200 shadow-amber-950/60',
  Rosé: 'bg-gradient-to-br from-pink-400 to-pink-800 border-pink-300 shadow-pink-950/60',
  Orange: 'bg-gradient-to-br from-orange-400 to-orange-800 border-orange-300 shadow-orange-950/60',
  Sparkling: 'bg-gradient-to-br from-emerald-400 to-emerald-800 border-emerald-200 shadow-emerald-950/60',
}

export default function CellarRack({ wines }: { wines: WineItem[] }) {
  const [selectedSlot, setSelectedSlot] = useState<string | null>('A1')

  // Only show active bottles with stock > 0
  const activeWines = wines.filter((w) => w.quantity > 0)

  // Map normalized slot coordinates (e.g. "A1") to bottles
  const slotMap = new Map<string, WineItem>()
  activeWines.forEach((wine) => {
    if (wine.location) {
      const normalized = wine.location.trim().toUpperCase().replace(/^RACK\s+/i, '')
      slotMap.set(normalized, wine)
    }
  })

  const selectedWine = selectedSlot ? slotMap.get(selectedSlot) : null

  // Bottles not currently sitting in an A1-D8 grid coordinate
  const unassignedWines = activeWines.filter((w) => {
    const loc = (w.location || '').trim().toUpperCase().replace(/^RACK\s+/i, '')
    return !ROWS.some((r) => COLS.some((c) => `${r}${c}` === loc))
  })

  const prefillQuickAdd = (slot: string) => {
    const input = document.querySelector<HTMLInputElement>('input[name="location"]')
    if (input) {
      input.value = slot
      input.focus()
      input.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  return (
    <section className="mb-12 rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles size={18} className="text-amber-400" />
            Interactive Cellar Matrix
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Click a glowing bottle neck to inspect, or click an empty cubby to assign a bottle
          </p>
        </div>

        {/* Color Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-300">
          {Object.keys(capsuleColors).map((color) => (
            <span key={color} className="flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded-full border ${capsuleColors[color]}`} />
              {color}
            </span>
          ))}
        </div>
      </div>

      {/* 2D Bottle-Neck Grid (Scrollable horizontally on mobile) */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[540px] bg-zinc-950/90 p-5 rounded-2xl border border-zinc-800/80 shadow-inner">
          {/* Column Headers */}
          <div className="grid grid-cols-9 gap-3 mb-2 text-center text-xs font-mono text-zinc-500">
            <div />
            {COLS.map((col) => (
              <div key={col}>COL {col}</div>
            ))}
          </div>

          {/* Rack Rows */}
          <div className="space-y-3">
            {ROWS.map((row) => (
              <div key={row} className="grid grid-cols-9 gap-3 items-center">
                <div className="text-center font-mono text-xs font-bold text-zinc-500">
                  ROW {row}
                </div>

                {COLS.map((col) => {
                  const coord = `${row}${col}`
                  const bottle = slotMap.get(coord)
                  const isSelected = selectedSlot === coord
                  const capsuleClass = bottle
                    ? capsuleColors[bottle.color] || capsuleColors.Red
                    : ''

                  return (
                    <motion.button
                      key={coord}
                      type="button"
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setSelectedSlot(coord)}
                      className={`relative aspect-square rounded-full flex flex-col items-center justify-center transition-all cursor-pointer ${
                        bottle
                          ? `border-2 shadow-lg ${capsuleClass}`
                          : 'bg-zinc-900/90 border border-dashed border-zinc-800 hover:border-zinc-600 text-zinc-600'
                      } ${
                        isSelected
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-zinc-950 scale-105'
                          : ''
                      }`}
                    >
                      {bottle ? (
                        <>
                          {/* Metallic Foil Neck Ring */}
                          <span className="w-3/5 h-3/5 rounded-full border border-white/30 bg-black/20 flex items-center justify-center text-[11px] font-bold text-white shadow-inner">
                            {coord}
                          </span>
                          {/* Quantity Badge if multiple stacked */}
                          {bottle.quantity > 1 && (
                            <span className="absolute -top-1 -right-1 bg-zinc-950 text-white border border-zinc-700 text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full">
                              {bottle.quantity}x
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-[11px] font-mono">{coord}</span>
                      )}
                    </motion.button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Slot Inspector Drawer */}
      <AnimatePresence mode="wait">
        {selectedSlot && (
          <motion.div
            key={selectedSlot}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-5 rounded-2xl bg-zinc-950 border border-zinc-800 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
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
