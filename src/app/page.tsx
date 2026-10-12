import { db } from '@/lib/db'
import { addQuickBottle } from './actions'
import WineCard from '@/components/WineCard'
import CellarRack from '@/components/CellarRack'
import DiscoHeader from '@/components/DiscoArt'

export const dynamic = 'force-dynamic'

export default async function CellarDashboard() {
  let units = await db.storageUnit.findMany({
    orderBy: { id: 'asc' },
  })

  if (units.length === 0) {
    await db.storageUnit.create({
      data: {
        name: 'Main Cellar Rack',
        prefix: 'MAIN',
        rows: 5,
        cols: 8,
        isPermanent: true,
      },
    })
    await db.storageUnit.create({
      data: {
        name: 'Box 1',
        prefix: 'BOX1',
        rows: 4,
        cols: 3,
        isPermanent: false,
      },
    })
    units = await db.storageUnit.findMany({
      orderBy: { id: 'asc' },
    })
  }

  const wines = await db.wine.findMany({
    orderBy: { dateAdded: 'desc' },
  })

  const totalBottles = wines.reduce((sum, w) => sum + w.quantity, 0)
  const totalCapacity = units.reduce((sum, u) => sum + u.rows * u.cols, 0)

  return (
    <main className="min-h-screen p-5 md:p-10 max-w-6xl mx-auto">
      {/* Disco Slice / RentPay Header with Mascot & Cream/Olive Switcher */}
      <DiscoHeader
        totalBottles={totalBottles}
        totalCapacity={totalCapacity}
        unitCount={units.length}
      />

      {/* Quick-Stash Ticket Form */}
      <form
        action={addQuickBottle}
        className="mb-10 theme-card p-5 rounded-3xl"
      >
        <div className="flex items-center justify-between mb-3">
          <span
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-lg font-black"
          >
            Quick Stash Ticket
          </span>
          <span
            style={{ fontFamily: 'var(--font-mono)' }}
            className="text-[11px] font-bold uppercase opacity-65"
          >
            New Bottle Entry
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <input
            name="winery"
            placeholder="Winery (e.g. Tyrrell's)"
            required
            className="theme-input p-2.5 rounded-xl text-sm font-semibold"
          />
          <input
            name="name"
            placeholder="Cuvée / Name"
            required
            className="theme-input p-2.5 rounded-xl text-sm font-semibold"
          />
          <input
            name="grapeVariety"
            placeholder="Grape (e.g. Shiraz)"
            required
            className="theme-input p-2.5 rounded-xl text-sm font-semibold"
          />
          <input
            name="vintage"
            type="number"
            placeholder="Vintage (e.g. 2022)"
            className="theme-input p-2.5 rounded-xl text-sm font-semibold"
          />
          <input
            name="location"
            placeholder="Slot (e.g. A1 or BOX1-A1)"
            className="theme-input p-2.5 rounded-xl text-sm font-semibold"
          />
          <input
            name="styleCategory"
            placeholder="Vibe (e.g. Funky, Savory)"
            className="theme-input p-2.5 rounded-xl text-sm font-semibold"
          />
          <div className="flex gap-2">
            <input
              name="quantity"
              type="number"
              defaultValue={1}
              min={1}
              className="w-20 theme-input p-2.5 rounded-xl text-sm font-bold text-center"
            />
            <select
              name="color"
              className="flex-1 theme-input p-2.5 rounded-xl text-sm font-bold"
            >
              <option value="Red">🍒 Red</option>
              <option value="White">🍋 White</option>
              <option value="Rosé">🌸 Rosé</option>
              <option value="Orange">🍊 Orange</option>
              <option value="Sparkling">✨ Fizz</option>
            </select>
          </div>
          <button
            type="submit"
            className="retro-btn bg-[#E04F33] text-[#FFFDF9] font-bold rounded-xl text-sm cursor-pointer py-2.5"
          >
            + Stash Bottle
          </button>
        </div>
      </form>

      {/* Interactive 5x8 Rack + Dynamic 4x3 Boxes */}
      <CellarRack wines={wines} units={units} />

      {/* Wine Card Menu Grid */}
      <div className="mb-4 flex items-center justify-between">
        <h2
          style={{ fontFamily: 'var(--font-display)' }}
          className="text-2xl font-black"
        >
          Bottle Lineup
        </h2>
      </div>

      {wines.length === 0 ? (
        <div className="text-center py-16 theme-card rounded-3xl opacity-80 font-semibold">
          Cellar is currently dry. Tap any cubby in the rack above to stash your first bottle!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wines.map((wine) => (
            <WineCard key={wine.id} wine={wine} />
          ))}
        </div>
      )}
    </main>
  )
}
