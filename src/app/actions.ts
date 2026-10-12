'use server'

import { db } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export async function addQuickBottle(formData: FormData) {
  const rawLocation = (formData.get('location') as string) || 'Unassigned'
  // Normalize coordinates like "a1" or "Rack A1" -> "A1"
  const cleanLocation = rawLocation.trim().toUpperCase().replace(/^RACK\s+/i, '')

  await db.wine.create({
    data: {
      winery: formData.get('winery') as string,
      name: formData.get('name') as string,
      grapeVariety: formData.get('grapeVariety') as string,
      styleCategory: (formData.get('styleCategory') as string) || 'Classic',
      vintage: Number(formData.get('vintage')) || null,
      quantity: Number(formData.get('quantity')) || 1,
      color: formData.get('color') as string,
      location: cleanLocation || 'Unassigned',
    },
  })
  revalidatePath('/')
}

export async function popCork(id: number) {
  const wine = await db.wine.findUnique({ where: { id } })
  if (!wine || wine.quantity <= 0) return

  const newQty = wine.quantity - 1

  await db.wine.update({
    where: { id },
    data: {
      quantity: newQty,
      // Free up the rack slot automatically when the last bottle is finished
      location: newQty === 0 ? 'Finished' : wine.location,
    },
  })
  revalidatePath('/')
}

export async function moveBottle(id: number, newLocation: string) {
  await db.wine.update({
    where: { id },
    data: { location: newLocation },
  })
  revalidatePath('/')
}
