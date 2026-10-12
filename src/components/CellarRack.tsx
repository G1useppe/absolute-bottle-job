'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Wine as WineIcon,
  ArrowRight,
  X,
  PlusCircle,
  PackagePlus,
  Settings2,
  Trash2,
  Check,
  RotateCcw,
  Clock,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react'
import {
  popCork,
  unpopCork,
  moveBottle,
  addStandardBox,
  updateStorageUnit,
  deleteStorageUnit,
} from '@/app/actions'
import { getMaturityInfo, MaturityStatus } from '@/lib/maturity'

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

type StorageUnitItem = {
  id: number
  name: string
  prefix: string
  rows: number
  cols: number
  isPermanent: boolean
}

const capsuleColors: Record<string, string> = {
  Red: 'bg-[#C93B2B] text-[#FFFDF9]',
  White: 'bg-[#E9B842] text-[#1C241B]',
  Rosé: 'bg-[#F0788C] text-[#1C241B]',
  Orange: 'bg-[#E87A2E] text-[#1C241B]',
  Sparkling: 'bg-[#C8D63E] text-[#1C241B]',
}

const getRowLabel = (index: number) => String.fromCharCode(65 + index)

function parseSlots(location: string | null): string[] {
  if (!location) return []
  return location
    .split(',')
    .map((s) => s.trim().toUpperCase().replace(/^RACK\s+/i, ''))
    .filter((s) => s.length > 0 && s !== 'UNASSIGNED' && s !== 'FINISHED')
}

export default function CellarRack({
  wines,
  units,
}: {
  wines: WineItem[]
  units: StorageUnitItem[]
}) {
  const [selectedSlot, setSelectedSlot] = useState<string | null>('A1')
  const [editingUnitId, setEditingUnitId] = useState<number | null>(null)
  const [maturityFilter, setMaturityFilter] = useState<'ALL' | MaturityStatus>(
    'ALL'
  )

  const [showSlotTicket, setShowSlotTicket] = useState(false)
  const [buyAgain, setBuyAgain] = useState<'REBUY' | 'PASS' | null>('REBUY')
  const [rating, setRating] = useState('')
  const [pricePaid, setPricePaid] = useState('')
  const [tastingNotes, setTastingNotes] = useState('')

  const activeWines = wines.filter((w) => w.quantity > 0)

  const allValidCoords = new Set<string>()
  units.forEach((unit) => {
    for (let r = 0; r < unit.rows; r++) {
      const rowLetter = getRowLabel(r)
      for (let c = 1; c <= unit.cols; c++) {
        const coord =
          unit.prefix === 'MAIN'
            ? `${rowLetter}${c}`
            : `${unit.prefix}-${rowLetter}${c}`
        allValidCoords.add(coord)
      }
    }
  })

  const slotMap = new Map<string, WineItem>()
  activeWines.forEach((wine) => {
    const slots = parseSlots(wine.location)
    slots.forEach((coord) => {
      slotMap.set(coord, wine)
    })
  })

  const selectedWine = selectedSlot ? slotMap.get(selectedSlot) : null
  const selectedMaturity = selectedWine ? getMaturityInfo(selectedWine) : null

  const unassignedWines = activeWines
    .map((w) => {
      const validSlottedCount = parseSlots(w.location).filter((loc) =>
        allValidCoords.has(loc)
      ).length
      return {
        ...w,
        unslottedCount: Math.max(0, w.quantity - validSlottedCount),
      }
    })
    .filter((w) => w.unslottedCount > 0)

  const prefillQuickAdd = (slot: string) => {
    const input = document.querySelector<HTMLInputElement>(
      'input[name="location"]'
    )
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
        className="theme-recessed p-5 rounded-2xl flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <h3
                style={{ fontFamily: 'var(--font-display)' }}
                className="font-black text-lg"
              >
                {unit.name}
              </h3>
              <span
                style={{ fontFamily: 'var(--font-mono)' }}
                className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#1C241B] text-[#F6F1E6]"
              >
                {unit.rows}x{unit.cols}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setEditingUnitId(isEditing ? null : unit.id)}
              className="retro-btn flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg theme-card cursor-pointer"
            >
              <Settings2 size={13} />
              {isEditing ? 'Close' : 'Resize'}
            </button>
          </div>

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
                className="mb-4 p-3 rounded-xl theme-card flex flex-wrap items-end gap-3 overflow-hidden"
              >
                <input type="hidden" name="id" value={unit.id} />
                <div className="flex-1 min-w-[110px]">
                  <label className="block text-[10px] font-bold uppercase opacity-75 mb-1">
                    Unit Name
                  </label>
                  <input
                    name="name"
                    defaultValue={unit.name}
                    className="w-full theme-input px-2.5 py-1.5 rounded-lg text-xs font-bold"
                  />
                </div>
                <div className="w-16">
                  <label className="block text-[10px] font-bold uppercase opacity-75 mb-1">
                    Rows
                  </label>
                  <input
                    name="rows"
                    type="number"
                    min={1}
                    max={20}
                    defaultValue={unit.rows}
                    className="w-full theme-input px-2.5 py-1.5 rounded-lg text-xs font-bold"
                  />
                </div>
                <div className="w-16">
                  <label className="block text-[10px] font-bold uppercase opacity-75 mb-1">
                    Cols
                  </label>
                  <input
                    name="cols"
                    type="number"
                    min={1}
                    max={20}
                    defaultValue={unit.cols}
                    className="w-full theme-input px-2.5 py-1.5 rounded-lg text-xs font-bold"
                  />
                </div>
                <button
                  type="submit"
                  className="retro-btn flex items-center gap-1 bg-[#C8D63E] text-[#1C241B] text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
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
                    className="retro-btn flex items-center gap-1 bg-[#C93B2B] text-[#FFFDF9] text-xs font-bold px-2.5 py-1.5 rounded-lg cursor-pointer"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                )}
              </motion.form>
            )}
          </AnimatePresence>

          <div className="overflow-x-auto pb-1">
            <div className={isCompactBox ? 'min-w-[210px]' : 'min-w-[520px]'}>
              <div className="space-y-2.5">
                {rowIndices.map((rIdx) => {
                  const rowLetter = getRowLabel(rIdx)
                  return (
                    <div key={rowLetter} className="flex items-center gap-2.5">
                      <div
                        style={{ fontFamily: 'var(--font-mono)' }}
                        className="w-5 text-right text-xs font-bold opacity-60 shrink-0"
                      >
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
                          const isSiblingSlot =
                            selectedWine &&
                            bottle &&
                            selectedWine.id === bottle.id &&
                            !isSelected

                          const bottleMaturity = bottle
                            ? getMaturityInfo(bottle)
                            : null
                          const isDimmedByRadar =
                            maturityFilter !== 'ALL' &&
                            (!bottleMaturity ||
                              bottleMaturity.status !== maturityFilter)

                          const capsuleClass = bottle
                            ? capsuleColors[bottle.color] || capsuleColors.Red
                            : ''

                          return (
                            <motion.button
                              key={fullCoord}
                              type="button"
                              whileHover={{ scale: 1.06 }}
                              whileTap={{ scale: 0.94 }}
                              onClick={() => {
                                setSelectedSlot(fullCoord)
                                setShowSlotTicket(false)
                              }}
                              style={{ fontFamily: 'var(--font-mono)' }}
                              className={`relative aspect-square max-w-[64px] w-full mx-auto rounded-full flex flex-col items-center justify-center transition-all cursor-pointer ${
                                bottle
                                  ? `border-2 border-[#1C241B] shadow-[2px_2px_0px_0px_#1C241B] ${capsuleClass}`
                                  : 'theme-input border-dashed opacity-75 hover:opacity-100'
                              } ${isDimmedByRadar ? 'opacity-20 scale-90' : ''} ${
                                isSelected
                                  ? 'ring-3 ring-[#E04F33] ring-offset-2 ring-offset-[var(--bg-recessed)] scale-105 !opacity-100'
                                  : isSiblingSlot
                                  ? 'ring-2 ring-[#D4E44A] ring-offset-1 ring-offset-[var(--bg-recessed)]'
                                  : ''
                              }`}
                            >
                              {bottle ? (
                                <>
                                  <span className="w-3/5 h-3/5 rounded-full border-2 border-[#1C241B]/40 bg-white/20 flex items-center justify-center text-[11px] font-bold">
                                    {shortCoord}
                                  </span>
                                  {bottle.quantity > 1 && (
                                    <span className="absolute -top-1 -right-1 bg-[#1C241B] text-[#F6F1E6] text-[10px] font-bold px-1.5 rounded-full">
                                      {bottle.quantity}x
                                    </span>
                                  )}
                                </>
                              ) : (
                                <span className="text-[11px] font-bold opacity-60">
                                  {shortCoord}
                                </span>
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
    <section className="mb-12 theme-card rounded-3xl p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h2
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-2xl font-black"
          >
            The Rack &amp; Box Matrix
          </h2>
          <p className="text-xs opacity-75 font-medium mt-0.5">
            Tap any wax seal to inspect a bottle, filter by Drinking Window Radar, or add a 2x3 or 4x3 box
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => addStandardBox(2, 3)}
            className="retro-btn flex items-center gap-1.5 px-3 py-2 rounded-xl theme-recessed text-xs font-bold cursor-pointer"
          >
            <PackagePlus size={15} />
            + Add 2x3 Box
          </button>

          <button
            type="button"
            onClick={() => addStandardBox(4, 3)}
            className="retro-btn flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C8D63E] text-[#1C241B] text-xs font-bold cursor-pointer"
          >
            <PackagePlus size={15} />
            + Add 4x3 Box
          </button>
        </div>
      </div>

      <div className="mb-6 p-3.5 rounded-2xl theme-recessed flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            style={{ fontFamily: 'var(--font-mono)' }}
            className="inline-flex items-center gap-1 text-[11px] font-bold uppercase opacity-75 mr-1"
          >
            <Clock size={13} /> Maturity Radar:
          </span>
          {(
            [
              { id: 'ALL', label: 'All Slots' },
              { id: 'IN_WINDOW', label: 'In Window' },
              { id: 'DRINK_SOON', label: 'Drink Soon' },
              { id: 'HOLD', label: 'Hold / Cellaring' },
              { id: 'PAST_PEAK', label: 'Past Peak' },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setMaturityFilter(pill.id)}
              className={`px-3 py-1 rounded-lg text-xs font-bold border border-[#1C241B] transition-all cursor-pointer ${
                maturityFilter === pill.id
                  ? 'bg-[#1C241B] text-[#D4E44A]'
                  : 'theme-card opacity-75 hover:opacity-100'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {Object.keys(capsuleColors).map((color) => (
            <span key={color} className="flex items-center gap-1.5 text-xs font-bold">
              <span
                className={`w-3 h-3 rounded-full border border-[#1C241B] ${capsuleColors[color]}`}
              />
              {color}
            </span>
          ))}
        </div>
      </div>

      {mainRack && <div className="mb-6">{renderUnitGrid(mainRack, false)}</div>}

      {boxes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {boxes.map((box) => renderUnitGrid(box, true))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {selectedSlot && (
          <motion.div
            key={selectedSlot}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-6 rounded-2xl theme-recessed p-4 space-y-4"
          >
            {selectedWine && selectedMaturity ? (
              <>
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        style={{ fontFamily: 'var(--font-mono)' }}
                        className="px-2.5 py-0.5 rounded-md bg-[#1C241B] text-[#D4E44A] text-xs font-bold"
                      >
                        SLOT {selectedSlot}
                      </span>
                      <span
                        style={{ fontFamily: 'var(--font-mono)' }}
                        className={`px-2 py-0.5 rounded-md border border-[#1C241B] text-[11px] font-bold ${selectedMaturity.badgeClass}`}
                      >
                        {selectedMaturity.label}
                      </span>
                      <span
                        style={{ fontFamily: 'var(--font-mono)' }}
                        className="text-xs uppercase font-bold opacity-75"
                      >
                        {selectedWine.gi} • {selectedWine.vintage || 'NV'}
                      </span>
                    </div>
                    <h3
                      style={{ fontFamily: 'var(--font-display)' }}
                      className="text-xl font-black mt-1"
                    >
                      {selectedWine.name
                        ? `${selectedWine.winery} ${selectedWine.name}`
                        : selectedWine.winery}{' '}
                      <span
                        style={{ fontFamily: 'var(--font-sans)' }}
                        className="text-sm font-semibold opacity-75"
                      >
                        — {selectedWine.grapeVariety} ({selectedWine.styleCategory})
                      </span>
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-end md:self-center">
                    <button
                      type="button"
                      onClick={() =>
                        moveBottle(selectedWine.id, 'Unassigned', selectedSlot)
                      }
                      className="retro-btn px-3 py-1.5 rounded-xl theme-card text-xs font-bold cursor-pointer"
                    >
                      Vacate {selectedSlot}
                    </button>
                    <button
                      type="button"
                      onClick={() => unpopCork(selectedWine.id)}
                      className="retro-btn flex items-center gap-1 px-3 py-1.5 rounded-xl theme-card text-xs font-bold cursor-pointer"
                    >
                      <RotateCcw size={13} />
                      Unpop (+1)
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSlotTicket(!showSlotTicket)}
                      className="retro-btn flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#E04F33] text-[#FFFDF9] text-xs font-bold cursor-pointer"
                    >
                      <WineIcon size={14} />
                      Pop {selectedSlot} ({selectedWine.quantity} total)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedSlot(null)}
                      className="p-1.5 opacity-60 hover:opacity-100 cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                {showSlotTicket && (
                  <div className="p-3.5 rounded-xl theme-card flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setBuyAgain(buyAgain === 'REBUY' ? null : 'REBUY')
                      }
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border-2 border-[#1C241B] cursor-pointer ${
                        buyAgain === 'REBUY'
                          ? 'bg-[#C8D63E] text-[#1C241B]'
                          : 'theme-recessed opacity-65'
                      }`}
                    >
                      <ThumbsUp size={13} /> Re-Buy
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setBuyAgain(buyAgain === 'PASS' ? null : 'PASS')
                      }
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border-2 border-[#1C241B] cursor-pointer ${
                        buyAgain === 'PASS'
                          ? 'bg-[#C93B2B] text-[#FFFDF9]'
                          : 'theme-recessed opacity-65'
                      }`}
                    >
                      <ThumbsDown size={13} /> Pass
                    </button>
                    <input
                      type="number"
                      min={50}
                      max={100}
                      value={rating}
                      onChange={(e) => setRating(e.target.value)}
                      placeholder="Score / 100"
                      className="w-28 theme-input px-2.5 py-1.5 rounded-lg text-xs font-bold"
                    />
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={pricePaid}
                      onChange={(e) => setPricePaid(e.target.value)}
                      placeholder="Price ($)"
                      className="w-28 theme-input px-2.5 py-1.5 rounded-lg text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={tastingNotes}
                      onChange={(e) => setTastingNotes(e.target.value)}
                      placeholder="Tasting note..."
                      className="flex-1 min-w-[180px] theme-input px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        await popCork(selectedWine.id, selectedSlot)
                        setShowSlotTicket(false)
                      }}
                      className="retro-btn px-3 py-1.5 rounded-lg theme-recessed text-xs font-bold cursor-pointer"
                    >
                      Skip Notes
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await popCork(selectedWine.id, selectedSlot, {
                          rating: rating ? Number(rating) : null,
                          pricePaid: pricePaid ? Number(pricePaid) : null,
                          tastingNotes,
                          buyAgain,
                        })
                        setShowSlotTicket(false)
                        setRating('')
                        setPricePaid('')
                        setTastingNotes('')
                      }}
                      className="retro-btn flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#E04F33] text-[#FFFDF9] text-xs font-bold cursor-pointer"
                    >
                      <Check size={13} /> Log &amp; Pop
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <span
                    style={{ fontFamily: 'var(--font-mono)' }}
                    className="px-2.5 py-0.5 rounded-md bg-[#1C241B] text-[#F6F1E6] text-xs font-bold"
                  >
                    SLOT {selectedSlot} — OPEN CUBBY
                  </span>
                  <p className="text-xs font-medium opacity-80 mt-1.5">
                    Drop an unslotted bottle into{' '}
                    <span style={{ fontFamily: 'var(--font-mono)' }} className="font-bold">
                      {selectedSlot}
                    </span>{' '}
                    or stash a new batch starting at this slot:
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
                  {unassignedWines.slice(0, 3).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => moveBottle(w.id, selectedSlot)}
                      className="retro-btn flex items-center gap-1.5 px-3 py-1.5 rounded-xl theme-card text-xs font-bold cursor-pointer"
                    >
                      Slot {w.name ? `${w.winery} ${w.name}` : w.winery} (
                      {w.unslottedCount} unslotted)
                      <ArrowRight size={12} />
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => prefillQuickAdd(selectedSlot)}
                    className="retro-btn flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#C8D63E] text-[#1C241B] text-xs font-bold cursor-pointer"
                  >
                    <PlusCircle size={14} />
                    Stash Starting at {selectedSlot}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
