import { db } from '@/lib/db'
import DashboardClient from '@/components/DashboardClient'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const wines = await db.wine.findMany({
    orderBy: { dateAdded: 'desc' },
  })

  return (
    <main className="min-h-screen p-5 md:p-10 max-w-6xl mx-auto animate-in fade-in">
      <div className="mb-8">
        <h1 style={{ fontFamily: 'var(--font-display)' }} className="text-4xl font-black">
          Cellar Analytics
        </h1>
        <p className="text-sm font-medium opacity-75 mt-2">
          Global analytics and cellar statistics
        </p>
      </div>

      <DashboardClient wines={wines} />
    </main>
  )
}
