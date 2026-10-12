'use server'

import { db } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export async function addQuickBottle(formData: FormData) {
  const rawLocation = (formData.get('location') as string) || 'Unassigned'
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

export async function addStandardBox() {
  const units = await db.storageUnit.findMany()
  const boxCount = units.filter((u) => !u.isPermanent).length + 1
  const uniqueSuffix = Date.now().toString().slice(-3)

  // Find the lowest unused Box number (e.g. BOX1, BOX2...)
  let boxNum = boxCount
  while (units.some((u) => u.prefix === `BOX${boxNum}`)) {
    boxNum++
  }

  await db.storageUnit.create({
    data: {
      name: `Box ${boxNum}`,
      prefix: `BOX${boxNum}` || `BOX${uniqueSuffix}`,
      rows: 4,
      cols: 3,
      isPermanent: false,
    },
  })
  revalidatePath('/')
}

export async function updateStorageUnit(formData: FormData) {
  const id = Number(formData.get('id'))
  const name = (formData.get('name') as string)?.trim() || 'Storage Unit'
  const rows = Math.min(Math.max(Number(formData.get('rows')) || 4, 1), 20)
  const cols = Math.min(Math.max(Number(formData.get('cols')) || 3, 1), 20)

  await db.storageUnit.update({
    where: { id },
    data: { name, rows, cols },
  })
  revalidatePath('/')
}

export async function deleteStorageUnit(id: number) {
  const unit = await db.storageUnit.findUnique({ where: { id } })
  if (!unit || unit.isPermanent) return

  // Unassign any bottles currently sitting in this box before deleting it
  await db.wine.updateMany({
    where: {
      location: {
        startsWith: `${unit.prefix}-`,
      },
    },
    data: { location: 'Unassigned' },
  })

  await db.storageUnit.delete({ where: { id } })
  revalidatePath('/')
}
