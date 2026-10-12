'use server'

import { db } from '@/lib/db'
import { ALL_KNOWN_GIS, isValidGI, normalizeGiSearch } from '@/lib/gis'
import { revalidatePath } from 'next/cache'

export type WineUpdatePayload = {
  id: number
  winery: string
  name: string | null
  gi: string
  grapeVariety: string
  styleCategory: string
  vintage: number | null
  quantity: number
  location: string | null
  color: string
}

export async function addQuickBottle(formData: FormData) {
  const rawLocation = (formData.get('location') as string) || 'Unassigned'
  const cleanLocation = rawLocation.trim().toUpperCase().replace(/^RACK\s+/i, '')

  const rawName = (formData.get('name') as string)?.trim()
  const cleanName = rawName && rawName.length > 0 ? rawName : null

  const submittedGi = (formData.get('gi') as string)?.trim()
  if (!submittedGi || !isValidGI(submittedGi)) {
    throw new Error('Please select a valid Geographical Indication (GI) from the list.')
  }

  await db.wine.create({
    data: {
      winery: (formData.get('winery') as string).trim(),
      name: cleanName,
      gi: submittedGi,
      grapeVariety: (formData.get('grapeVariety') as string).trim(),
      styleCategory: (formData.get('styleCategory') as string)?.trim() || 'Classic',
      vintage: Number(formData.get('vintage')) || null,
      quantity: Number(formData.get('quantity')) || 1,
      color: formData.get('color') as string,
      location: cleanLocation || 'Unassigned',
    },
  })
  revalidatePath('/')
}

export async function saveBulkWineEdits(updates: WineUpdatePayload[]) {
  for (const item of updates) {
    // Match GI forgivingly (handles case/accent differences)
    const matchedGi =
      ALL_KNOWN_GIS.find(
        (g) => normalizeGiSearch(g) === normalizeGiSearch(item.gi)
      ) || (isValidGI(item.gi) ? item.gi : null)

    if (!matchedGi) {
      throw new Error(
        `Invalid GI "${item.gi}" on ${item.winery}. Please pick an official GI from the list.`
      )
    }

    const cleanName =
      item.name && item.name.trim().length > 0 ? item.name.trim() : null
    const rawLoc = (item.location || 'Unassigned').trim()
    const cleanQty = Math.max(0, Number(item.quantity) || 0)

    const cleanLoc =
      cleanQty === 0
        ? 'Finished'
        : rawLoc.toUpperCase() === 'UNASSIGNED' || rawLoc === ''
        ? 'Unassigned'
        : rawLoc.toUpperCase().replace(/^RACK\s+/i, '')

    await db.wine.update({
      where: { id: item.id },
      data: {
        winery: item.winery.trim() || 'Unknown Producer',
        name: cleanName,
        gi: matchedGi,
        grapeVariety: item.grapeVariety.trim() || 'Blend',
        styleCategory: item.styleCategory.trim() || 'Classic',
        vintage: item.vintage ? Number(item.vintage) : null,
        quantity: cleanQty,
        location: cleanLoc,
        color: item.color,
      },
    })
  }

  revalidatePath('/')
}

export async function deleteBottle(id: number) {
  await db.wine.delete({
    where: { id },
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
