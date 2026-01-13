// app/api/stores/route.ts

export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/utils'
import { z } from 'zod'

// GET /api/stores - List stores (with optional city filter)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const cityId = searchParams.get('cityId')

    const stores = await prisma.store.findMany({
      where: cityId ? { cityId } : {},
      include: { city: true },
      orderBy: { brand: 'asc' },
    })

    return successResponse(stores)
  } catch (error) {
    return errorResponse('Failed to fetch stores', 500)
  }
}

// POST /api/stores - Create new store
const createStoreSchema = z.object({
  name: z.string().min(1).max(200),
  brand: z.string().min(1).max(100),
  cityId: z.string().uuid(),
  address: z.string().max(300).optional(),
  category: z.enum(['GROCERY', 'RETAIL']).default('GROCERY'),
  isPartner: z.boolean().default(false),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = createStoreSchema.parse(body)

    // Verify city exists
    const city = await prisma.city.findUnique({ where: { id: data.cityId } })
    if (!city) {
      return errorResponse('City not found', 404)
    }

    const store = await prisma.store.create({ data })

    return successResponse(store, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Invalid data: ' + error.message, 400)
    }
    return errorResponse('Failed to create store', 500)
  }
}
