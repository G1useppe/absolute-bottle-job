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

function parseSlotList(location: string | null | undefined): string[] {
  if (!location) return []
  return location
    .split(',')
    .map((s) => s.trim().toUpperCase().replace(/^RACK\s+/i, ''))
    .filter((s) => s.length > 0 && s !== 'UNASSIGNED' && s !== 'FINISHED')
}

function formatSlotList(slots: string[], quantity: number): string {
  if (quantity <= 0) return 'Finished'
  if (slots.length === 0) return 'Unassigned'
  return Array.from(new Set(slots)).join(', ')
}

const getRowLabel = (index: number) => String.fromCharCode(65 + index)

export async function addQuickBottle(formData: FormData) {
  const winery = (formData.get('winery') as string).trim()
  const rawName = (formData.get('name') as string)?.trim()
  const cleanName = rawName && rawName.length > 0 ? rawName : null

  const submittedGi = (formData.get('gi') as string)?.trim()
  if (!submittedGi || !isValidGI(submittedGi)) {
    throw new Error('Please select a valid Geographical Indication (GI) from the list.')
  }

  const grapeVariety = (formData.get('grapeVariety') as string).trim()
  const styleCategory =
    (formData.get('styleCategory') as string)?.trim() || 'Classic'
  const vintage = Number(formData.get('vintage')) || null
  const quantity = Math.max(1, Number(formData.get('quantity')) || 1)
  const color = formData.get('color') as string

  const rawLocation = (formData.get('location') as string) || ''
  let requestedSlots = parseSlotList(rawLocation)

  // Collect all currently occupied slots across active bottles
  const activeWines = await db.wine.findMany({
    where: { quantity: { gt: 0 } },
  })
  const occupiedSlots = new Set<string>()
  activeWines.forEach((w) => {
    parseSlotList(w.location).forEach((s) => occupiedSlots.add(s))
  })

  // If user entered 1 starting slot (e.g. "A1" or "BOX1-A1") and quantity > 1,
  // auto-fan across the next open slots in that storage unit
  if (requestedSlots.length === 1 && quantity > 1) {
    const startSlot = requestedSlots[0]
    const match = startSlot.match(/^(?:([A-Z0-9]+)-)?([A-Z])(\d+)$/)

    if (match) {
      const unitPrefix = match[1] || 'MAIN'
      const unit = await db.storageUnit.findUnique({
        where: { prefix: unitPrefix },
      })

      if (unit) {
        const allUnitCoords: string[] = []
        for (let r = 0; r < unit.rows; r++) {
          const rowLetter = getRowLabel(r)
          for (let c = 1; c <= unit.cols; c++) {
            allUnitCoords.push(
              unit.prefix === 'MAIN'
                ? `${rowLetter}${c}`
                : `${unit.prefix}-${rowLetter}${c}`
            )
          }
        }

        const startIndex = allUnitCoords.indexOf(startSlot)
        if (startIndex !== -1) {
          const fannedSlots: string[] = []
          for (
            let i = startIndex;
            i < allUnitCoords.length && fannedSlots.length < quantity;
            i++
          ) {
            const candidate = allUnitCoords[i]
            if (!occupiedSlots.has(candidate)) {
              fannedSlots.push(candidate)
            }
          }
          if (fannedSlots.length > 0) {
            requestedSlots = fannedSlots
          }
        }
      }
    }
  } else if (requestedSlots.length > 0) {
    // Filter out any slots already occupied by another bottle
    requestedSlots = requestedSlots
      .filter((s) => !occupiedSlots.has(s))
      .slice(0, quantity)
  }

  // Check if an identical wine already exists in the cellar to merge quantities & slots
  const existingMatches = await db.wine.findMany({
    where: {
      gi: submittedGi,
      vintage,
      color,
    },
  })

  const existingDuplicate = existingMatches.find(
    (w) =>
      w.winery.toLowerCase() === winery.toLowerCase() &&
      (w.name || '').toLowerCase() === (cleanName || '').toLowerCase()
  )

  if (existingDuplicate) {
    const existingSlots =
      existingDuplicate.quantity > 0
        ? parseSlotList(existingDuplicate.location)
        : []
    const newTotalQty = existingDuplicate.quantity + quantity
    const mergedSlots = [...existingSlots, ...requestedSlots].slice(
      0,
      newTotalQty
    )

    await db.wine.update({
      where: { id: existingDuplicate.id },
      data: {
        quantity: newTotalQty,
        location: formatSlotList(mergedSlots, newTotalQty),
      },
    })
  } else {
    await db.wine.create({
      data: {
        winery,
        name: cleanName,
        gi: submittedGi,
        grapeVariety,
        styleCategory,
        vintage,
        quantity,
        color,
        location: formatSlotList(requestedSlots, quantity),
      },
    })
  }

  revalidatePath('/')
  revalidatePath('/archive')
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
    const cleanQty = Math.max(0, Number(item.quantity) || 0)
    const parsedSlots = parseSlotList(item.location).slice(0, cleanQty)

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
        location: formatSlotList(parsedSlots, cleanQty),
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

export async function popCork(id: number, specificSlot?: string) {
  const wine = await db.wine.findUnique({ where: { id } })
  if (!wine || wine.quantity <= 0) return

  const currentSlots = parseSlotList(wine.location)
  const normalizedTarget = specificSlot
    ? specificSlot.trim().toUpperCase().replace(/^RACK\s+/i, '')
    : null

  let poppedSlot = 'Unassigned'
  let remainingSlots = [...currentSlots]

  if
