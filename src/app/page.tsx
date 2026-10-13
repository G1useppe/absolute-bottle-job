import { db } from '@/lib/db'
import CellarRack from '@/components/CellarRack'
import DiscoHeader from '@/components/DiscoArt'
import BottleLineup from '@/components/BottleLineup'
import StashWorkspace from '@/components/StashWorkspace'

export const dynamic = 'force-dynamic'

export default async function CellarDashboard() {
  // Fetch units or create default layout if empty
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

  // Fetch all wines and pop logs
  const wines = await db.wine.findMany({
    orderBy: { dateAdded: 'desc' },
  })
  
  const poppedCount = await db.popLog.count()

  // Calculate capacities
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

      <StashWorkspace>
        <CellarRack wines={wines} units={units} />
      </StashWorkspace>

      <BottleLineup wines={wines} />
    </main>
  )
}
