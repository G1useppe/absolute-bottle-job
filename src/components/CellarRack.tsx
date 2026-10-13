// 1. Add these new optional props to your CellarRack component definition
type CellarRackProps = {
  wines: WineItem[]
  units: StorageUnit[]
  isStashing?: boolean
  stashMode?: 'NONE' | 'SINGLE' | 'MULTIPLE'
  selectedSlots?: string[]
  onSlotSelect?: (slotId: string) => void
}

// 2. Inside the grid mapping, wherever you render an EMPTY slot, modify it to accept clicks if isStashing is true:
const isSelected = selectedSlots?.includes(slotId)

if (isEmpty) {
  return (
    <button
      key={slotId}
      type="button"
      disabled={!isStashing}
      onClick={() => isStashing && onSlotSelect && onSlotSelect(slotId)}
      className={`
        relative aspect-square rounded-full border-2 transition-all
        ${isStashing ? 'cursor-pointer hover:border-[#E04F33]' : 'cursor-default'}
        ${isSelected ? 'bg-[#E04F33] border-[#E04F33] scale-110 shadow-lg' : 'border-[var(--border-ink)] opacity-20'}
      `}
    >
      {/* Optional: Add a small plus icon inside selected slots */}
      {isSelected && <Plus size={14} className="absolute inset-0 m-auto text-[#FFFDF9]" />}
    </button>
  )
}
