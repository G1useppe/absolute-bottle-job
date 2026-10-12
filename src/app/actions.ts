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
  drinkFrom: number | null
  drinkUntil: number | null
  quantity: number
  location: string | null
  color: string
}

export type PopTicketPayload = {
  rating?: number | null
  tastingNotes?: string | null
  buyAgain?: string | null // 'REBUY' | 'PASS' | null
  pricePaid?: number | null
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
  const drinkFrom = Number(formData.get('drinkFrom')) || null
  const drinkUntil = Number(formData.get('drinkUntil')) || null
  const quantity = Math.max(1, Number(formData.get('quantity')) || 1)
  const color = formData.get('color') as string

  const rawLocation = (formData.get('location') as string) || ''
  let requestedSlots = parseSlotList(rawLocation)

  const activeWines = await db.wine.findMany({
    where: { quantity: { gt: 0 } },
  })
  const occupiedSlots = new Set<string>()
  activeWines.forEach((w) => {
    parseSlotList(w.location).forEach((s) => occupiedSlots.add(s))
  })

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
    requestedSlots = requestedSlots
      .filter((s) => !occupiedSlots.has(s))
      .slice(0, quantity)
  }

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
        drinkFrom: drinkFrom ?? existingDuplicate.drinkFrom,
        drinkUntil: drinkUntil ?? existingDuplicate.drinkUntil,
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
        drinkFrom,
        drinkUntil,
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
        drinkFrom: item.drinkFrom ? Number(item.drinkFrom) : null,
        drinkUntil: item.drinkUntil ? Number(item.drinkUntil) : null,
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

export async function popCork(
  id: number,
  specificSlot?: string,
  ticket?: PopTicketPayload
) {
  const wine = await db.wine.findUnique({ where: { id } })
  if (!wine || wine.quantity <= 0) return

  const currentSlots = parseSlotList(wine.location)
  const normalizedTarget = specificSlot
    ? specificSlot.trim().toUpperCase().replace(/^RACK\s+/i, '')
    : null

  let poppedSlot = 'Unassigned'
  let remainingSlots = [...currentSlots]

  if (normalizedTarget && remainingSlots.includes(normalizedTarget)) {
    poppedSlot = normalizedTarget
    remainingSlots = remainingSlots.filter((s) => s !== normalizedTarget)
  } else if (remainingSlots.length > 0) {
    if (wine.quantity <= remainingSlots.length) {
      poppedSlot = remainingSlots[remainingSlots.length - 1]
      remainingSlots = remainingSlots.slice(0, -1)
    }
  }

  const newQty = wine.quantity - 1

  const cleanRating =
    ticket?.rating && !Number.isNaN(Number(ticket.rating))
      ? Math.min(Math.max(Number(ticket.rating), 1), 100)
      : null
  const cleanPrice =
    ticket?.pricePaid && !Number.isNaN(Number(ticket.pricePaid))
      ? Math.max(0, Number(ticket.pricePaid))
      : null
  const cleanNotes =
    ticket?.tastingNotes && ticket.tastingNotes.trim().length > 0
      ? ticket.tastingNotes.trim()
      : null
  const cleanBuyAgain =
    ticket?.buyAgain === 'REBUY' || ticket?.buyAgain === 'PASS'
      ? ticket.buyAgain
      : null

  await db.$transaction([
    db.popLog.create({
      data: {
        wineId: wine.id,
        previousSlot: poppedSlot,
        rating: cleanRating,
        tastingNotes: cleanNotes,
        buyAgain: cleanBuyAgain,
        pricePaid: cleanPrice,
      },
    }),
    db.wine.update({
      where: { id },
      data: {
        quantity: newQty,
        location: formatSlotList(remainingSlots, newQty),
      },
    }),
  ])

  revalidatePath('/')
  revalidatePath('/archive')
}

export async function updatePopLogTicket(
  logId: number,
  ticket: PopTicketPayload
) {
  const cleanRating =
    ticket.rating && !Number.isNaN(Number(ticket.rating))
      ? Math.min(Math.max(Number(ticket.rating), 1), 100)
      : null
  const cleanPrice =
    ticket.pricePaid && !Number.isNaN(Number(ticket.pricePaid))
      ? Math.max(0, Number(ticket.pricePaid))
      : null
  const cleanNotes =
    ticket.tastingNotes && ticket.tastingNotes.trim().length > 0
      ? ticket.tastingNotes.trim()
      : null
  const cleanBuyAgain =
    ticket.buyAgain === 'REBUY' || ticket.buyAgain === 'PASS'
      ? ticket.buyAgain
      : null

  await db.popLog.update({
    where: { id: logId },
    data: {
      rating: cleanRating,
      tastingNotes: cleanNotes,
      buyAgain: cleanBuyAgain,
      pricePaid: cleanPrice,
    },
  })

  revalidatePath('/archive')
}

async function isSlotCurrentlyTaken(
  slot: string,
  excludeWineId?: number
): Promise<boolean> {
  const activeWines = await db.wine.findMany({
    where: {
      quantity: { gt: 0 },
      ...(excludeWineId ? { id: { not: excludeWineId } } : {}),
    },
  })
  return activeWines.some((w) => parseSlotList(w.location).includes(slot))
}

export async function unpopCork(id: number) {
  const wine = await db.wine.findUnique({ where: { id } })
  if (!wine) return

  const latestLog = await db.popLog.findFirst({
    where: { wineId: id },
    orderBy: { poppedAt: 'desc' },
  })

  const currentSlots = wine.quantity > 0 ? parseSlotList(wine.location) : []
  const newQty = wine.quantity + 1

  if (
    latestLog?.previousSlot &&
    latestLog.previousSlot !== 'Finished' &&
    latestLog.previousSlot !== 'Unassigned'
  ) {
    const taken = await isSlotCurrentlyTaken(latestLog.previousSlot)
    if (!taken && !currentSlots.includes(latestLog.previousSlot)) {
      currentSlots.push(latestLog.previousSlot)
    }
  }

  await db.wine.update({
    where: { id },
    data: {
      quantity: newQty,
      location: formatSlotList(currentSlots, newQty),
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

  const currentSlots = wine.quantity > 0 ? parseSlotList(wine.location) : []
  const newQty = wine.quantity + 1

  if (
    log.previousSlot &&
    log.previousSlot !== 'Finished' &&
    log.previousSlot !== 'Unassigned'
  ) {
    const taken = await isSlotCurrentlyTaken(log.previousSlot)
    if (!taken && !currentSlots.includes(log.previousSlot)) {
      currentSlots.push(log.previousSlot)
    }
  }

  await db.$transaction([
    db.wine.update({
      where: { id: wine.id },
      data: {
        quantity: newQty,
        location: formatSlotList(currentSlots, newQty),
      },
    }),
    db.popLog.delete({
      where: { id: logId },
    }),
  ])

  revalidatePath('/')
  revalidatePath('/archive')
}

export async function moveBottle(
  id: number,
  newLocation: string,
  fromSlot?: string
) {
  const wine = await db.wine.findUnique({ where: { id } })
  if (!wine) return

  let slots = parseSlotList(wine.location)
  const cleanTarget = newLocation.trim().toUpperCase().replace(/^RACK\s+/i, '')

  if (cleanTarget === 'UNASSIGNED') {
    if (fromSlot) {
      const cleanFrom = fromSlot.trim().toUpperCase().replace(/^RACK\s+/i, '')
      slots = slots.filter((s) => s !== cleanFrom)
    } else {
      slots = []
    }
  } else {
    if (fromSlot) {
      const cleanFrom = fromSlot.trim().toUpperCase().replace(/^RACK\s+/i, '')
      slots = slots.filter((s) => s !== cleanFrom)
    }
    if (!slots.includes(cleanTarget)) {
      if (slots.length >= wine.quantity) {
        slots[slots.length - 1] = cleanTarget
      } else {
        slots.push(cleanTarget)
      }
    }
  }

  await db.wine.update({
    where: { id },
    data: { location: formatSlotList(slots, wine.quantity) },
  })
  revalidatePath('/')
}

export async function addStandardBox(rows: number = 4, cols: number = 3) {
  const units = await db.storageUnit.findMany()
  const boxCount = units.filter((u) => !u.isPermanent).length + 1
  const uniqueSuffix = Date.now().toString().slice(-3)

  let boxNum = boxCount
  while (units.some((u) => u.prefix === `BOX${boxNum}`)) {
    boxNum++
  }

  const validRows = Math.min(Math.max(Number(rows) || 4, 1), 20)
  const validCols = Math.min(Math.max(Number(cols) || 3, 1), 20)

  await db.storageUnit.create({
    data: {
      name: `Box ${boxNum} (${validRows}×${validCols})`,
      prefix: `BOX${boxNum}` || `BOX${uniqueSuffix}`,
      rows: validRows,
      cols: validCols,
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

  const allWines = await db.wine.findMany()
  for (const w of allWines) {
    const slots = parseSlotList(w.location)
    const filtered = slots.filter((s) => !s.startsWith(`${unit.prefix}-`))
    if (filtered.length !== slots.length) {
      await db.wine.update({
        where: { id: w.id },
        data: { location: formatSlotList(filtered, w.quantity) },
      })
    }
  }

  await db.storageUnit.delete({ where: { id } })
  revalidatePath('/')
}
