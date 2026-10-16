'use server'

import { db } from '@/lib/db'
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
  format: string
}

export async function addQuickBottle(formData: FormData) {
  const winery = formData.get('winery') as string
  const name = formData.get('name') as string | null
  const gi = formData.get('gi') as string
  const grapeVariety = formData.get('grapeVariety') as string
  const styleCategory = formData.get('styleCategory') as string
  
  const vintageRaw = formData.get('vintage') as string
  const vintage = vintageRaw ? parseInt(vintageRaw, 10) : null
  
  const drinkFromRaw = formData.get('drinkFrom') as string
  const drinkFrom = drinkFromRaw ? parseInt(drinkFromRaw, 10) : null
  
  const drinkUntilRaw = formData.get('drinkUntil') as string
  const drinkUntil = drinkUntilRaw ? parseInt(drinkUntilRaw, 10) : null
  
  const quantityRaw = formData.get('quantity') as string
  const quantity = quantityRaw ? parseInt(quantityRaw, 10) : 1
  
  const color = formData.get('color') as string || 'Red'
  const format = formData.get('format') as string || '750ml'
  const location = formData.get('location') as string | null

  await db.wine.create({
    data: {
      winery,
      name: name || null,
      gi,
      grapeVariety,
      styleCategory,
      vintage,
      drinkFrom,
      drinkUntil,
      quantity,
      color,
      format,
      location,
    }
  })
  
  revalidatePath('/')
}

export async function popCork(
  wineId: number, 
  slotToClear?: string, 
  ticket?: { 
    rating?: number | null
    pricePaid?: number | null
    tastingNotes?: string | null
    buyAgain?: 'REBUY' | 'PASS' | null 
  }
) {
  const wine = await db.wine.findUnique({ where: { id: wineId } })
  if (!wine || wine.quantity <= 0) return

  let newLocation = wine.location
  let poppedSlot: string | null = slotToClear || null

  if (wine.location) {
    const slots = wine.location.split(',').map(s => s.trim()).filter(s => s.length > 0)
    if (slots.length > 0) {
      if (slotToClear && slots.includes(slotToClear)) {
         newLocation = slots.filter(s => s !== slotToClear).join(', ')
      } else {
         poppedSlot = slots[0]
         newLocation = slots.slice(1).join(', ')
      }
    }
  }

  await db.wine.update({
    where: { id: wineId },
    data: { quantity: wine.quantity - 1, location: newLocation || null }
  })

  await db.popLog.create({
    data: {
      wineId,
      previousSlot: poppedSlot,
      rating: ticket?.rating || null,
      pricePaid: ticket?.pricePaid || null,
      tastingNotes: ticket?.tastingNotes || null,
      buyAgain: ticket?.buyAgain || null
    }
  })

  revalidatePath('/')
}

export async function unpopCork(wineId: number) {
  const wine = await db.wine.findUnique({ where: { id: wineId } })
  if (!wine) return
  await db.wine.update({ where: { id: wineId }, data: { quantity: wine.quantity + 1 } })
  revalidatePath('/')
}

export async function unpopLogEntry(logId: number) {
  const log = await db.popLog.findUnique({ where: { id: logId }, include: { wine: true } })
  if (!log) return

  const wine = log.wine
  let restoredLocation = wine.location

  if (log.previousSlot) {
    const currentSlots = wine.location ? wine.location.split(',').map(s => s.trim()).filter(s => s.length > 0) : []
    if (!currentSlots.includes(log.previousSlot)) {
      currentSlots.push(log.previousSlot)
      restoredLocation = currentSlots.join(', ')
    }
  }

  await db.wine.update({
    where: { id: wine.id },
    data: { quantity: wine.quantity + 1, location: restoredLocation }
  })

  await db.popLog.delete({ where: { id: logId } })
  revalidatePath('/')
}

export async function updatePopLogTicket(
  logId: number, 
  data: { buyAgain?: 'REBUY' | 'PASS' | null, rating?: number | null, pricePaid?: number | null, tastingNotes?: string }
) {
  await db.popLog.update({ where: { id: logId }, data })
  revalidatePath('/')
}

export async function saveBulkWineEdits(payload: WineUpdatePayload[]) {
  await db.$transaction(
    payload.map(wine => 
      db.wine.update({
        where: { id: wine.id },
        data: {
          winery: wine.winery,
          name: wine.name,
          gi: wine.gi,
          grapeVariety: wine.grapeVariety,
          styleCategory: wine.styleCategory,
          vintage: wine.vintage,
          drinkFrom: wine.drinkFrom,
          drinkUntil: wine.drinkUntil,
          quantity: wine.quantity,
          location: wine.location,
          color: wine.color,
          format: wine.format,
        }
      })
    )
  )
  revalidatePath('/')
}

export async function deleteBottle(id: number) {
  await db.popLog.deleteMany({ where: { wineId: id } })
  await db.wine.delete({ where: { id } })
  revalidatePath('/')
}

export async function addStorageBox() {
  const units = await db.storageUnit.findMany()
  const boxCount = units.filter((u) => !u.isPermanent).length + 1
  await db.storageUnit.create({
    data: { name: `Box ${boxCount} (4×3)`, prefix: `BOX${boxCount}`, rows: 4, cols: 3, isPermanent: false },
  })
  revalidatePath('/')
}

export async function addHalfDozenBox() {
  const units = await db.storageUnit.findMany()
  const boxCount = units.filter((u) => !u.isPermanent).length + 1
  await db.storageUnit.create({
    data: { name: `Box ${boxCount} (3×2)`, prefix: `BOX${boxCount}`, rows: 2, cols: 3, isPermanent: false },
  })
  revalidatePath('/')
}

export async function createCustomRack(formData: FormData) {
  const name = formData.get('name') as string
  const prefix = (formData.get('prefix') as string).toUpperCase().replace(/[^A-Z0-9]/g, '')
  const cols = parseInt(formData.get('cols') as string, 10)
  const rows = parseInt(formData.get('rows') as string, 10)
  
  await db.storageUnit.create({
    data: { name, prefix, cols, rows, isPermanent: true },
  })
  revalidatePath('/')
}

export async function updateStorageUnit(id: number, formData: FormData) {
  const name = formData.get('name') as string
  const cols = parseInt(formData.get('cols') as string, 10)
  const rows = parseInt(formData.get('rows') as string, 10)

  await db.storageUnit.update({
    where: { id },
    data: { name, cols, rows },
  })
  revalidatePath('/')
}

export async function deleteStorageUnit(id: number) {
  await db.storageUnit.delete({ where: { id } })
  revalidatePath('/')
}

export async function moveBottle(wineId: number, oldSlot: string, newSlot: string) {
  const wine = await db.wine.findUnique({ where: { id: wineId } })
  if (!wine || !wine.location) return

  const slots = wine.location.split(',').map(s => s.trim()).filter(s => s.length > 0)
  const updatedSlots = slots.map(s => s === oldSlot ? newSlot : s)

  await db.wine.update({
    where: { id: wineId },
    data: { location: updatedSlots.join(', ') }
  })

  revalidatePath('/')
}

export async function addLoosePile() {
  const existing = await db.storageUnit.findFirst({ where: { prefix: 'LOOSE' } })
  if (!existing) {
    await db.storageUnit.create({
      data: {
        name: 'Loose Pile',
        prefix: 'LOOSE',
        rows: 1,
        cols: 1, 
        isPermanent: true,
      },
    })
    revalidatePath('/')
  }
}
