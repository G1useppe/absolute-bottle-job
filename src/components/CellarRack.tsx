'use client'

import React, { useState, useEffect } from 'react'
import { Plus, PackagePlus, Settings, Trash2, Check, X } from 'lucide-react'
import { 
  addStorageBox, 
  addHalfDozenBox, 
  addLoosePile,
  updateStorageUnit, 
  deleteStorageUnit, 
  createCustomRack,
  moveBottle
} from '@/app/actions'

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
  format: string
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
  selectedSlots?: string[]
  onSlotSelect?: (slotId: string) => void
}

export const badgeStyles: Record<string, string> = {
  Red: 'bg-[#7D212B]', 
  White: 'bg-[#E9B842]',
  Rosé: 'bg-[#F0788C]',
  'Sparkling Rosé': 'bg-[#F39CBA]',
  Orange: 'bg-[#E87A2E]',
  Sparkling: 'bg-[#C8D63E]',
  Dessert: 'bg-[#D79A2A]',
}

export default function CellarRack({
  wines,
  units,
  isStashing = false,
  selectedSlots = [],
  onSlotSelect,
}: CellarRackProps) {
  const [editingId, setEditingId] = useState<number | null>(null)
  const [showNewRack, setShowNewRack] = useState(false)
  
  const [tooltip, setTooltip] = useState<{ 
    bottle: WineItem; slotId: string; x: number; y: number 
  } | null>(null)
  
  const [draggedSlot, setDraggedSlot] = useState<string | null>(null)
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null)

  useEffect(() => {
    const handleScroll = () => setTooltip(null)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const occupiedSlots = new Map<string, WineItem>()
  wines.forEach((wine) => {
    if (wine.location && wine.quantity > 0) {
      const slots = wine.location.split(',').map((s) => s.trim())
      slots.forEach((slot) => {
        if (slot) occupiedSlots.set(slot, wine)
      })
    }
  })

  const handleMouseEnter = (
    e: React.MouseEvent<HTMLDivElement>, 
    bottle: WineItem, 
    slotId: string
  ) => {
    if (draggedSlot) return
    const rect = e.currentTarget.getBoundingClientRect()
    setTooltip({
      bottle,
      slotId,
      x: rect.left + rect.width / 2,
      y: rect.top - 10
    })
  }

  const handleDrop = async (e: React.DragEvent, targetSlotId: string) => {
    e.preventDefault()
    setDragOverSlot(null)
    
    const sourceSlotId = e.dataTransfer.getData('text/plain')
    if (!sourceSlotId || sourceSlotId === targetSlotId) return

    const wineToMove = occupiedSlots.get(sourceSlotId)
    if (wineToMove) {
      setTooltip(null)
      setDraggedSlot(null)
      await moveBottle(wineToMove.id, sourceSlotId, targetSlotId)
    }
  }

  const renderSlot = (slotId: string) => {
    const bottle = occupiedSlots.get(slotId)
    const isEmpty = !bottle
    const isSelected = selectedSlots.includes(slotId)
    const isDropTarget = dragOverSlot === slotId

    if (isEmpty) {
      let buttonClasses = 'relative aspect-square w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 transition-all flex items-center justify-center shrink-0 '
      
      if (isStashing) {
        buttonClasses += 'cursor-pointer hover:border-[#E04F33] hover:opacity-100 opacity-50 '
      } else {
        buttonClasses += 'cursor-default border-[var(--border-ink)] '
      }

      if (!isStashing && !isDropTarget && !isSelected) {
        buttonClasses += 'opacity-20 '
      }
      if (isSelected) {
        buttonClasses += 'bg-[#E04F33] border-[#E04F33] scale-110 shadow-lg opacity-100 '
      }
      if (isDropTarget) {
        buttonClasses += 'bg-[#D4E44A]/30 border-[#D4E44A] scale-110 shadow-lg opacity-100 border-dashed '
      }

      return (
        <button
          key={slotId}
          type="button"
          disabled={!isStashing}
          onClick={() => isStashing && onSlotSelect && onSlotSelect(slotId)}
          onDragOver={(e) => {
            if (!isStashing && !editingId) {
              e.preventDefault()
              setDragOverSlot(slotId)
            }
          }}
          onDragLeave={() => setDragOverSlot(null)}
          onDrop={(e) => handleDrop(e, slotId)}
          className={buttonClasses}
        >
          {isSelected && <Plus size={16} className="text-[#FFFDF9]" />}
        </button>
      )
    }

    const colorClass = badgeStyles[bottle.color] || badgeStyles.Red
    const isBeingDragged = draggedSlot === slotId
    
    // Scale logic based on format
    let sizeClasses = 'w-10 h-10 sm:w-12 sm:h-12' // 750ml default
    if (bottle.format === '375ml') sizeClasses = 'w-7 h-7 sm:w-9 sm:h-9'
    if (bottle.format === '1500ml') sizeClasses = 'w-12 h-12 sm:w-14 sm:h-14 z-10'

    let dragClasses = `aspect-square ${sizeClasses} rounded-full border-2 border-[#1C241B] shrink-0 shadow-[2px_2px_0px_0px_#1C241B] transition-transform `
    
    if (!isStashing && !editingId) {
      dragClasses += 'cursor-grab active:cursor-grabbing hover:scale-110 '
    } else {
      dragClasses += 'cursor-help '
    }

    if (isBeingDragged) {
      dragClasses += 'opacity-30 scale-90 shadow-none '
    } else {
      dragClasses += 'opacity-90 '
    }
    
    dragClasses += colorClass

    // Center the smaller/larger dots inside their grid cell using a wrapper
    return (
      <div key={slotId} className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center shrink-0">
        <div 
          draggable={!isStashing && !editingId}
          onDragStart={(e) => {
            e.dataTransfer.setData('text/plain', slotId)
            setDraggedSlot(slotId)
            setTooltip(null)
          }}
          onDragEnd={() => setDraggedSlot(null)}
          onMouseEnter={(e) => handleMouseEnter(e, bottle, slotId)}
          onMouseLeave={() => setTooltip(null)}
          className={dragClasses} 
        />
      </div>
    )
  }

  const hasLoosePile = units.some(u => u.prefix === 'LOOSE')

  return (
    <div className="w-full relative">
      <div className="flex flex-wrap items-start gap-6 sm:gap-8">
        {units.map((unit) => {
          const isEditing = editingId === unit.id
          const isLoose = unit.prefix === 'LOOSE'
          const needsScroll = !isLoose && unit.cols > 4

          let looseSlotCount = 1
          if (isLoose) {
            const looseKeys = Array.from(occupiedSlots.keys()).filter(k => k.startsWith('LOOSE-'))
            const maxIdx = looseKeys.reduce((max, k) => {
              const num = parseInt(k.split('-')[1], 10)
              return (!isNaN(num) && num > max) ? num : max
            }, 0)
            looseSlotCount = maxIdx + 1
          }

          const cardClass = `theme-card p-5 sm:p-8 rounded-3xl shrink-0 relative group ${isLoose ? 'w-full max-w-[420px]' : 'w-fit'}`

          return (
            <div key={unit.id} className={cardClass}>
              {!isStashing && !isEditing && (
                <button 
                  onClick={() => setEditingId(unit.id)}
                  className="absolute top-4 right-4 p-2 opacity-0 group-hover:opacity-100 transition-opacity bg-[#1C241B] text-[#F6F1E6] rounded-lg cursor-pointer z-10"
                >
                  <Settings size={14} />
                </button>
              )}

              {isEditing ? (
                <form action={async (formData) => {
                  await updateStorageUnit(unit.id, formData)
                  setEditingId(null)
                }} className="mb-6 bg-[#1C241B] p-4 rounded-xl text-[#F6F1E6]">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-bold text-sm">Edit Rack</span>
                    <button type="button" onClick={() => setEditingId(null)} className="cursor-pointer"><X size={16} /></button>
                  </div>
                  <input name="name" defaultValue={unit.name} className="w-full bg-white/10 px-3 py-1.5 rounded mb-2 text-sm" placeholder="Name" required />
                  {!isLoose && (
                    <div className="flex gap-2 mb-3">
                      <input name="cols" type="number" defaultValue={unit.cols} min={1} max={20} className="w-1/2 bg-white/10 px-3 py-1.5 rounded text-sm" placeholder="Cols" required />
                      <input name="rows" type="number" defaultValue={unit.rows} min={1} max={20} className="w-1/2 bg-white/10 px-3 py-1.5 rounded text-sm" placeholder="Rows" required />
                    </div>
                  )}
                  {isLoose && (
                    <>
                      <input type="hidden" name="cols" value={1} />
                      <input type="hidden" name="rows" value={1} />
                    </>
                  )}
                  <div className="flex justify-between gap-2 mt-2">
                    <button type="button" onClick={() => { deleteStorageUnit(unit.id); setEditingId(null) }} className="p-2 bg-[#C93B2B] rounded text-white cursor-pointer"><Trash2 size={14} /></button>
                    <button type="submit" className="flex-1 bg-[#D4E44A] text-[#1C241B] rounded font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"><Check size={14}/> Save</button>
                  </div>
                </form>
              ) : (
                <div className="mb-4 border-b-2 border-[var(--border-ink)] pb-3 pr-8">
                  <h3 style={{ fontFamily: 'var(--font-display)' }} className="text-2xl font-black">{unit.name}</h3>
                  <p style={{ fontFamily: 'var(--font-mono)' }} className="text-xs font-bold opacity-60 uppercase tracking-wider mt-1">
                    {isLoose ? 'Dynamic Overflow' : `${unit.cols} WIDE × ${unit.rows} HIGH`}
                  </p>
                </div>
              )}

              {isLoose ? (
                <div className="pt-8 pb-4">
                  <div className="flex flex-wrap gap-2 sm:gap-3 items-center">
                    {Array.from({ length: looseSlotCount }).map((_, i) => renderSlot(`LOOSE-${i + 1}`))}
                  </div>
                </div>
              ) : (
                <div className={`${needsScroll ? 'overflow-x-auto pb-4 px-1 -mx-1' : 'pb-4'}`}>
                  <div className="grid gap-2 sm:gap-3 min-w-max items-center justify-items-center" style={{ gridTemplateColumns: `repeat(${unit.cols}, minmax(40px, 1fr))` }}>
                    {Array.from({ length: unit.rows }).map((_, rowIndex) => {
                      const rowLetter = String.fromCharCode(65 + rowIndex)
                      return Array.from({ length: unit.cols }).map((_, colIndex) => {
                        const colNum = colIndex + 1
                        const slotId = unit.prefix === 'MAIN' ? `${rowLetter}${colNum}` : `${unit.prefix}-${rowLetter}${colNum}`
                        return renderSlot(slotId)
                      })
                    })}
                  </div>
                </div>
              )}
            </div>
          )
        })}

        <div className="theme-card p-5 sm:p-8 rounded-3xl w-fit shrink-0 flex flex-col items-center justify-start border-dashed opacity-80 hover:opacity-100 transition-opacity min-h-[220px]">
          <div className="w-16 h-16 rounded-full bg-[#1C241B] text-[#F6F1E6] flex items-center justify-center mb-4 shadow-inner mt-2">
            <PackagePlus size={28} />
          </div>
          
          {!showNewRack ? (
            <>
              <p style={{ fontFamily: 'var(--font-display)' }} className="text-xl font-black mb-4">Add Storage</p>
              <div className="flex flex-col gap-2 w-full min-w-[160px]">
                <form action={addStorageBox}><button type="submit" className="retro-btn w-full bg-[#C8D63E] text-[#1C241B] px-4 py-2 rounded-xl font-bold text-xs cursor-pointer"><Plus size={14} className="inline mr-1" /> 12-Bottle Box</button></form>
                <form action={addHalfDozenBox}><button type="submit" className="retro-btn w-full bg-[#E04F33] text-[#FFFDF9] px-4 py-2 rounded-xl font-bold text-xs cursor-pointer"><Plus size={14} className="inline mr-1" /> 6-Bottle Box</button></form>
                {!hasLoosePile && (
                  <form action={addLoosePile}><button type="submit" className="retro-btn w-full bg-[#E9B842] text-[#1C241B] px-4 py-2 rounded-xl font-bold text-xs cursor-pointer"><Plus size={14} className="inline mr-1" /> Loose Pile</button></form>
                )}
                <button type="button" onClick={() => setShowNewRack(true)} className="retro-btn w-full bg-[#1C241B] text-[#F6F1E6] px-4 py-2 rounded-xl font-bold text-xs cursor-pointer"><Plus size={14} className="inline mr-1" /> Custom Rack</button>
              </div>
            </>
          ) : (
            <form action={async (formData) => { await createCustomRack(formData); setShowNewRack(false) }} className="w-full min-w-[160px] flex flex-col gap-2">
              <input name="name" placeholder="Rack Name" required className="w-full px-3 py-2 rounded-lg text-sm border-2 border-[#1C241B]" />
              <input name="prefix" placeholder="Prefix (e.g. R2)" required className="w-full px-3 py-2 rounded-lg text-sm border-2 border-[#1C241B] uppercase" />
              <div className="flex gap-2">
                <input name="cols" type="number" placeholder="Cols" min={1} required className="w-1/2 px-3 py-2 rounded-lg text-sm border-2 border-[#1C241B]" />
                <input name="rows" type="number" placeholder="Rows" min={1} required className="w-1/2 px-3 py-2 rounded-lg text-sm border-2 border-[#1C241B]" />
              </div>
              <div className="flex gap-2 mt-2">
                <button type="button" onClick={() => setShowNewRack(false)} className="w-1/2 py-2 border-2 border-[#1C241B] rounded-lg font-bold text-xs cursor-pointer">Cancel</button>
                <button type="submit" className="w-1/2 py-2 bg-[#D4E44A] text-[#1C241B] border-2 border-[#1C241B] rounded-lg font-bold text-xs cursor-pointer">Create</button>
              </div>
            </form>
          )}
        </div>
      </div>

      {tooltip && (
        <div 
          className="fixed z-[9999] pointer-events-none w-56 p-3.5 bg-[#1C241B] text-[#FFFDF9] text-center rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] border-2 border-[var(--border-ink)] animate-in fade-in zoom-in-95 duration-100"
          style={{ left: tooltip.x, top: tooltip.y, transform: 'translate(-50%, -100%)' }}
        >
          <p style={{ fontFamily: 'var(--font-mono)' }} className="text-[10px] font-bold text-[#D4E44A] uppercase tracking-wider mb-1.5">Slot {tooltip.slotId}</p>
          <p style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-black leading-tight break-words whitespace-normal">{tooltip.bottle.winery}</p>
          {tooltip.bottle.name && <p className="text-xs font-bold break-words whitespace-normal opacity-90 mt-1 italic">{tooltip.bottle.name}</p>}
          <p className="text-xs font-semibold truncate opacity-90 mt-1">{tooltip.bottle.grapeVariety}</p>
          <p className="text-[11px] font-medium opacity-75 mt-1.5 border-t border-white/20 pt-1.5">
            {tooltip.bottle.vintage || 'NV'} • {tooltip.bottle.color} • {tooltip.bottle.format || '750ml'}
          </p>
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-[#1C241B]" />
        </div>
      )}
    </div>
  )
}
