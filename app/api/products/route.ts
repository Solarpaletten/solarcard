// app/api/products/route.ts

export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/utils'
import { z } from 'zod'

// GET /api/products - List all products (dictionary)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')

    const products = await prisma.product.findMany({
      where: category ? { category: category as any } : {},
      orderBy: { canonicalName: 'asc' },
    })

    return successResponse(products)
  } catch (error) {
    return errorResponse('Failed to fetch products', 500)
  }
}

// POST /api/products - Create new product (dictionary entry)
const createProductSchema = z.object({
  canonicalName: z.string().min(1).max(100),
  category: z.enum(['FRUIT', 'VEGETABLE', 'DAIRY', 'MEAT', 'BREAD', 'DRINK', 'SNACK', 'OTHER']),
  unit: z.enum(['KG', 'PIECE', 'LITER']).default('PIECE'),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = createProductSchema.parse(body)

    const product = await prisma.product.create({ data })

    return successResponse(product, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Invalid data: ' + error.message, 400)
    }
    // Check for unique constraint violation
    if ((error as any)?.code === 'P2002') {
      return errorResponse('Product with this name already exists', 409)
    }
    return errorResponse('Failed to create product', 500)
  }
}
