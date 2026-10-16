'use client'

import React, { useState } from 'react'
import { Plus, X, MousePointerClick, Check } from 'lucide-react'
import GiSearchSelect from './GiSearchSelect'
import GrapeSearchSelect from './GrapeSearchSelect'
import { addQuickBottle } from '@/app/actions'

export default function StashWorkspace({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<'NONE' | 'SINGLE' | 'MULTIPLE'>('NONE')
  const [step, setStep] = useState<'FORM' | 'SELECTING'>('FORM')
  const [pendingWine, setPendingWine] = useState<FormData | null>(null)
  const [selectedSlots, setSelectedSlots] = useState<string[]>([])

  const handleStartStash = (selectedMode: 'SINGLE' | 'MULTIPLE') => {
    setMode(selectedMode)
    setStep('FORM')
    setPendingWine(null)
    setSelectedSlots([])
  }

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    setPendingWine(formData)
    setStep('SELECTING')
  }

  const cancelStash = () => {
    setMode('NONE')
    setStep('FORM')
    setPendingWine(null)
    setSelectedSlots([])
  }

  const commitStash = async () => {
    if (!pendingWine || selectedSlots.length === 0) return
    
    pendingWine.set('location', selectedSlots.join(', '))
    pendingWine.set('quantity', selectedSlots.length.toString())

    await addQuickBottle(pendingWine)
    cancelStash()
  }

  return (
    <div className="mb-10">
      {mode === 'NONE' && (
        <div className="flex gap-3">
          <button
            onClick={() => handleStartStash('SINGLE')}
            className="retro-btn flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#E04F33] text-[#FFFDF9] font-bold text-sm cursor-pointer"
          >
            <Plus size={16} /> Stash Single Bottle
          </button>
          <button
            onClick={() => handleStartStash('MULTIPLE')}
            className="retro-btn flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#C8D63E] text-[#1C241B] font-bold text-sm cursor-pointer"
          >
            <Plus size={16} /> Stash Multiple Bottles
          </button>
        </div>
      )}

      {mode !== 'NONE' && step === 'FORM' && (
        <form onSubmit={handleFormSubmit} className="theme-card p-5 rounded-3xl animate-in fade-in slide-in-from-top-4">
          <div className="flex items-center justify-between mb-4">
            <span style={{ fontFamily: 'var(--font-display)' }} className="text-xl font-black">
              Enter Wine Details
            </span>
            <button type="button" onClick={cancelStash} className="opacity-60 hover:opacity-100 cursor-pointer">
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <input name="winery" placeholder="Producer / Estate" required className="theme-input p-2.5 rounded-xl text-sm font-semibold" />
            <input name="name" placeholder="Cuvée (Optional)" className="theme-input p-2.5 rounded-xl text-sm font-semibold" />
            <GiSearchSelect />
            <GrapeSearchSelect />
            <input name="styleCategory" placeholder="Style" className="theme-input p-2.5 rounded-xl text-sm font-semibold" />
            
            <div className="grid grid-cols-3 gap-2">
              <input name="vintage" type="number" placeholder="Vintage" className="theme-input p-2.5 rounded-xl text-sm font-semibold" />
              <select name="color" className="theme-input p-2.5 rounded-xl text-sm font-bold cursor-pointer">
                <option value="Red">Red</option>
                <option value="White">White</option>
                <option value="Rosé">Rosé</option>
                <option value="Sparkling Rosé">Sparkling Rosé</option>
                <option value="Orange">Orange</option>
                <option value="Sparkling">Sparkling</option>
                <option value="Dessert">Dessert</option>
              </select>
              <select name="format" className="theme-input p-2.5 rounded-xl text-sm font-bold cursor-pointer" defaultValue="750ml">
                <option value="375ml">375ml</option>
                <option value="750ml">750ml</option>
                <option value="1500ml">1.5L</option>
              </select>
            </div>
          </div>

          <button type="submit" className="retro-btn mt-4 w-full bg-[#1C241B] text-[#D4E44A] py-3 rounded-xl font-bold text-sm cursor-pointer">
            Next: Select {mode === 'SINGLE' ? 'Slot' : 'Slots'} on Rack →
          </button>
        </form>
      )}

      {mode !== 'NONE' && step === 'SELECTING' && (
        <div className="theme-card bg-[#D4E44A] text-[#1C241B] p-4 rounded-2xl flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-3">
            <MousePointerClick className="animate-bounce" size={20} />
            <div>
              <p className="font-bold text-sm">Click empty slots on the rack below to assign.</p>
              <p className="text-xs font-semibold opacity-75">
                {selectedSlots.length} slot(s) selected
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={cancelStash} className="px-3 py-2 rounded-xl border-2 border-[#1C241B] font-bold text-xs cursor-pointer">
              Cancel
            </button>
            <button 
              onClick={commitStash}
              disabled={selectedSlots.length === 0}
              className="retro-btn flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1C241B] text-[#D4E44A] font-bold text-xs disabled:opacity-50 cursor-pointer"
            >
              <Check size={14} /> Confirm & Stash
            </button>
          </div>
        </div>
      )}

      <div className="mt-6">
        {React.Children.map(children, child => {
          if (React.isValidElement(child)) {
            return React.cloneElement(child as React.ReactElement<any>, { 
              isStashing: step === 'SELECTING',
              stashMode: mode,
              selectedSlots,
              onSlotSelect: (slotId: string) => {
                if (mode === 'SINGLE') {
                  setSelectedSlots([slotId])
                } else {
                  setSelectedSlots(prev => 
                    prev.includes(slotId) ? prev.filter(id => id !== slotId) : [...prev, slotId]
                  )
                }
              }
            })
          }
          return child
        })}
      </div>
    </div>
  )
}
