import { db } from '@/lib/db'
import { addQuickBottle } from './actions'
import WineCard from '@/components/WineCard'
import CellarRack from '@/components/CellarRack'

export const dynamic = 'force-dynamic'

export default async function CellarDashboard() {
  // Ensure the permanent 5x8 Main Rack exists on first boot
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
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10 max-w-6xl mx-auto">
      <header className="mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight text-white">
          Absolute Bottle Job
        </h1>
        <p className="text-zinc-400 mt-1">
          {totalBottles} {totalBottles === 1 ? 'bottle' : 'bottles'} resting across{' '}
          {totalCapacity} total slots ({units.length}{' '}
          {units.length === 1 ? 'unit' : 'units'})
        </p>
      </header>

      {/* Quick-Add Bar */}
      <form
        action={addQuickBottle}
        className="mb-10 grid grid-cols-2 md:grid-cols-4 gap-3 bg-zinc-900/80 p-4 rounded-2xl border border-zinc-800"
      >
        <input
          name="winery"
          placeholder="Winery (e.g. Tyrrell's)"
          required
          className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-sm text-white"
        />
        <input
          name="name"
          placeholder="Cuvée / Name"
          required
          className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-sm text-white"
        />
        <input
          name="grapeVariety"
          placeholder="Grape (e.g. Shiraz)"
          required
          className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-sm text-white"
        />
        <input
          name="vintage"
          type="number"
          placeholder="Vintage (e.g. 2021)"
          className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-sm text-white"
        />
        <input
          name="location"
          placeholder="Slot (e.g. A1 or BOX1-A1)"
          className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-sm text-white"
        />
        <input
          name="styleCategory"
          placeholder="Style (e.g. Earthy, Crisp)"
          className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-sm text-white"
        />
        <div className="flex gap-2">
          <input
            name="quantity"
            type="number"
            defaultValue={1}
            min={1}
            className="w-20 bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-sm text-white"
          />
          <select
            name="color"
            className="flex-1 bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-sm text-white"
          >
            <option value="Red">Red</option>
            <option value="White">White</option>
            <option value="Rosé">Rosé</option>
            <option value="Orange">Orange</option>
            <option value="Sparkling">Sparkling</option>
          </select>
        </div>
        <button
          type="submit"
          className="bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-xl text-sm transition-colors cursor-pointer py-2.5"
        >
          + Stash Bottle
        </button>
      </form>

      {/* Interactive 5x8 Rack + Dynamic 4x3 Boxes */}
      <CellarRack wines={wines} units={units} />

      {/* Wine Card Grid */}
      {wines.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-zinc-800 rounded-2xl text-zinc-500">
          Cellar is currently dry. Click any slot in the rack or boxes above to stash your first bottle!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {wines.map((wine) => (
            <WineCard key={wine.id} wine={wine} />
          ))}
        </div>
      )}
    </main>
  )
}
