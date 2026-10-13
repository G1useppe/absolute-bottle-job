import { db } from '@/lib/db'
import CellarRack from '@/components/CellarRack'
import DiscoHeader from '@/components/DiscoArt'
import BottleLineup from '@/components/BottleLineup'
import StashWorkspace from '@/components/StashWorkspace'

export const dynamic = 'force-dynamic'

export default async function CellarDashboard() {
  // ... (keep your existing db fetching logic)

  return (
    <main className="min-h-screen p-5 md:p-10 max-w-6xl mx-auto">
      <DiscoHeader
        totalBottles={totalBottles}
        totalCapacity={totalCapacity}
        unitCount={units.length}
        poppedCount={poppedCount}
      />

      {/* The new interactive wrapper entirely replaces the old <form> */}
      <StashWorkspace>
        <CellarRack wines={wines} units={units} />
      </StashWorkspace>

      <BottleLineup wines={wines} />
    </main>
  )
}
