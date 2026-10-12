'use server'

import { db } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export async function addQuickBottle(formData: FormData) {
  await db.wine.create({
    data: {
      winery: formData.get('winery') as string,
      name: formData.get('name') as string,
      grapeVariety: formData.get('grapeVariety') as string,
      styleCategory: (formData.get('styleCategory') as string) || 'Classic',
      vintage: Number(formData.get('vintage')) || null,
      quantity: Number(formData.get('quantity')) || 1,
      color: formData.get('color') as string,
      location: (formData.get('location') as string) || 'Unassigned',
    },
  })
  revalidatePath('/')
}

export async function popCork(id: number) {
  await db.wine.update({
    where: { id },
    data: { quantity: { decrement: 1 } },
  })
  revalidatePath('/')
}
