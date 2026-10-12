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
  revalidatePath('/archive')
}

export async function deleteBottle(id: number) {
  await db.wine.delete({
    where: { id },
  })
  revalidatePath('/')
  revalidatePath('/archive')
}

export async function popCork(id: number) {
  const wine = await db.wine.findUnique({ where: { id } })
  if (!wine || wine.quantity <= 0) return

  const newQty = wine.quantity - 1

  await db.$transaction([
    db.popLog.create({
      data: {
        wineId: wine.id,
        previousSlot: wine.location || 'Unassigned',
      },
    }),
    db.wine.update({
      where: { id },
      data: {
        quantity: newQty,
        location: newQty === 0 ? 'Finished' : wine.location,
      },
    }),
  ])

  revalidatePath('/')
  revalidatePath('/archive')
}

export async function unpopCork(id: number) {
  const wine = await db.wine.findUnique({ where: { id } })
  if (!wine) return

  // Find the most recent cork pop for this wine to recover its previous slot
  const latestLog = await db.popLog.findFirst({
    where: { wineId: id },
    orderBy: { poppedAt: 'desc' },
  })

  let restoredLocation = wine.location

  if (
    (!wine.location ||
      wine.location === 'Finished' ||
      wine.location === 'Unassigned') &&
    latestLog?.previousSlot &&
    latestLog.previousSlot !== 'Finished' &&
    latestLog.previousSlot !== 'Unassigned'
  ) {
    // Make sure another active bottle hasn't claimed that slot in the meantime
    const slotTaken = await db.wine.findFirst({
      where: {
        id: { not: id },
        location: latestLog.previousSlot,
        quantity: { gt: 0 },
      },
    })
    restoredLocation = slotTaken ? 'Unassigned' : latestLog.previousSlot
  } else if (wine.location === 'Finished') {
    restoredLocation = 'Unassigned'
  }

  await db.wine.update({
    where: { id },
    data: {
      quantity: { increment: 1 },
      location: restoredLocation,
    },
  })

  if (latestLog) {
    await db.popLog.delete({ where: { id: latestLog.id } })
  }

  revalidatePath('/')
  revalidatePath('/archive')
}

export async function unpopLogEntry(logId: number) {
  const log = await db.popLog.findUnique({ where: { id: logId } })
  if (!log) return

  const wine = await db.wine.findUnique({ where: { id: log.wineId } })
  if (!wine) return

  let restoredLocation = wine.location

  if (
    (!wine.location ||
      wine.location === 'Finished' ||
      wine.location === 'Unassigned') &&
    log.previousSlot &&
    log.previousSlot !== 'Finished' &&
    log.previousSlot !== 'Unassigned'
  ) {
    const slotTaken = await db.wine.findFirst({
      where: {
        id: { not: wine.id },
        location: log.previousSlot,
        quantity: { gt: 0 },
      },
    })
    restoredLocation = slotTaken ? 'Unassigned' : log.previousSlot
  } else if (wine.location === 'Finished') {
    restoredLocation = 'Unassigned'
  }

  await db.$transaction([
    db.wine.update({
      where: { id: wine.id },
      data: {
        quantity: { increment: 1 },
        location: restoredLocation,
      },
    }),
    db.popLog.delete({
      where: { id: logId },
    }),
  ])

  revalidatePath('/')
  revalidatePath('/archive')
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
