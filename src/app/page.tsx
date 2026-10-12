import { db } from '@/lib/db'
import { addQuickBottle } from './actions'
import CellarRack from '@/components/CellarRack'
import DiscoHeader from '@/components/DiscoArt'
import GiSearchSelect from '@/components/GiSearchSelect'
import BottleLineup from '@/components/BottleLineup'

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
        name: 'Box 1 (4×3)',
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

  const poppedCount = await db.popLog.count()

  const totalBottles = wines.reduce((sum, w) => sum + w.quantity, 0)
  const totalCapacity = units.reduce((sum, u) => sum + u.rows * u.cols, 0)

  return (
    <main className="min-h-screen p-5 md:p-10 max-w-6xl mx-auto">
      <DiscoHeader
        totalBottles={totalBottles}
        totalCapacity={totalCapacity}
        unitCount={units.length}
        poppedCount={poppedCount}
      />

      {/* Quick-Stash Ticket Form */}
      <form
        action={addQuickBottle}
        className="mb-10 theme-card p-5 rounded-3xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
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
            Leave Drink Window blank to auto-estimate from GI &amp; Vintage
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <input
            name="winery"
            placeholder="Producer / Estate (e.g. Château Meyney)"
            required
            className="theme-input p-2.5 rounded-xl text-sm font-semibold"
          />
          <input
            name="name"
            placeholder="Cuvée / Name (Optional — e.g. Vat 1)"
            className="theme-input p-2.5 rounded-xl text-sm font-semibold"
          />

          <GiSearchSelect />

          <input
            name="grapeVariety"
            placeholder="Grape / Blend (e.g. Nebbiolo, Sangiovese)"
            required
            className="theme-input p-2.5 rounded-xl text-sm font-semibold"
          />
          <input
            name="styleCategory"
            placeholder="Style (e.g. Structured, Earthy)"
            className="theme-input p-2.5 rounded-xl text-sm font-semibold"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              name="vintage"
              type="number"
              placeholder="Vintage (2022)"
              className="theme-input p-2.5 rounded-xl text-sm font-semibold"
            />
            <input
              name="location"
              placeholder="Start Slot (A1 / BOX1-A1)"
              className="theme-input p-2.5 rounded-xl text-sm font-semibold"
            />
          </div>

          {/* Optional Drinking Window Years */}
          <div className="grid grid-cols-2 gap-2">
            <input
              name="drinkFrom"
              type="number"
              placeholder="Drink From (Auto)"
              className="theme-input p-2.5 rounded-xl text-sm font-semibold"
              title="Optional: Year to start drinking (auto-calculated if blank)"
            />
            <input
              name="drinkUntil"
              type="number"
              placeholder="Drink Until (Auto)"
              className="theme-input p-2.5 rounded-xl text-sm font-semibold"
              title="Optional: Peak maturity end year (auto-calculated if blank)"
            />
          </div>

          <div className="flex gap-2">
            <input
              name="quantity"
              type="number"
              defaultValue={1}
              min={1}
              max={48}
              className="w-20 theme-input p-2.5 rounded-xl text-sm font-bold text-center"
              title="Number of bottles to stash"
            />
            <select
              name="color"
              className="flex-1 theme-input p-2.5 rounded-xl text-sm font-bold"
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
            className="retro-btn bg-[#E04F33] text-[#FFFDF9] font-bold rounded-xl text-sm cursor-pointer py-2.5"
          >
            + Stash Bottle(s)
          </button>
        </div>
      </form>

      <CellarRack wines={wines} units={units} />

      <BottleLineup wines={wines} />
    </main>
  )
}
