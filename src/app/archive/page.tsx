import { db } from '@/lib/db'
import DiscoHeader from '@/components/DiscoArt'
import ArchiveLedger from '@/components/ArchiveLedger'

export const dynamic = 'force-dynamic'

export default async function ArchivePage() {
  const units = await db.storageUnit.findMany()
  const wines = await db.wine.findMany()
  const popLogs = await db.popLog.findMany({
    include: { wine: true },
    orderBy: { poppedAt: 'desc' },
  })

  const totalBottles = wines.reduce((sum, w) => sum + w.quantity, 0)
  const totalCapacity = units.reduce((sum, u) => sum + u.rows * u.cols, 0)

  const loggedWineIds = new Set(popLogs.map((l) => l.wineId))
  const unloggedEmptyWines = wines.filter(
    (w) => w.quantity <= 0 && !loggedWineIds.has(w.id)
  )

  const serializedLogs = popLogs.map((log) => ({
    id: log.id,
    wineId: log.wineId,
    previousSlot: log.previousSlot,
    poppedAt: log.poppedAt.toISOString(),
    rating: log.rating,
    tastingNotes: log.tastingNotes,
    buyAgain: log.buyAgain,
    pricePaid: log.pricePaid,
    wine: log.wine,
  }))

  return (
    <main className="min-h-screen p-5 md:p-10 max-w-6xl mx-auto">
      <DiscoHeader
        totalBottles={totalBottles}
        totalCapacity={totalCapacity}
        unitCount={units.length}
        poppedCount={popLogs.length}
      />

      <div className="mb-6">
        <h2
          style={{ fontFamily: 'var(--font-display)' }}
          className="text-3xl font-black"
        >
          Popped Corks Archive
        </h2>
        <p className="text-xs opacity-75 font-medium mt-1">
          Every bottle opened from your cellar, stamped with the date it was
          popped, tasting notes, Re-Buy verdict, and original rack coordinate.
        </p>
      </div>

      <ArchiveLedger
        logs={serializedLogs}
        unloggedEmptyWines={unloggedEmptyWines}
      />
    </main>
  )
}
