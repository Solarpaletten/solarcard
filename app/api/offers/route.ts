// app/api/offers/route.ts

export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/utils'
import { z } from 'zod'

// GET /api/offers - List active offers (with filters)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const cityId = searchParams.get('cityId')
    const storeId = searchParams.get('storeId')
    const category = searchParams.get('category')

    const now = new Date()

    const offers = await prisma.offer.findMany({
      where: {
        isActive: true,
        validFrom: { lte: now },
        validTo: { gte: now },
        ...(cityId && { cityId }),
        ...(storeId && { storeId }),
        ...(category && { product: { category: category as any } }),
      },
      include: {
        store: true,
        product: true,
        city: true,
      },
      orderBy: { validTo: 'asc' },
    })

    return successResponse(offers)
  } catch (error) {
    return errorResponse('Failed to fetch offers', 500)
  }
}

// POST /api/offers - Create new offer
const createOfferSchema = z.object({
  storeId: z.string().uuid(),
  productId: z.string().uuid(),
  cityId: z.string().uuid(),
  price: z.number().positive(),
  oldPrice: z.number().positive().optional(),
  validFrom: z.string().transform((s) => new Date(s)),
  validTo: z.string().transform((s) => new Date(s)),
  source: z.enum(['MANUAL', 'PDF', 'WEB', 'TELEGRAM']).default('MANUAL'),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = createOfferSchema.parse(body)

    // Verify references exist
    const [store, product, city] = await Promise.all([
      prisma.store.findUnique({ where: { id: data.storeId } }),
      prisma.product.findUnique({ where: { id: data.productId } }),
      prisma.city.findUnique({ where: { id: data.cityId } }),
    ])

    if (!store) return errorResponse('Store not found', 404)
    if (!product) return errorResponse('Product not found', 404)
    if (!city) return errorResponse('City not found', 404)

    const offer = await prisma.offer.create({
      data: {
        ...data,
        price: data.price,
        oldPrice: data.oldPrice,
      },
      include: { store: true, product: true, city: true },
    })

    return successResponse(offer, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Invalid data: ' + error.message, 400)
    }
    return errorResponse('Failed to create offer', 500)
  }
}
