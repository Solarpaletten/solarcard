// app/api/baskets/route.ts

export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import prisma from '@/lib/prisma'
import { authOptions } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'
import { z } from 'zod'

// GET /api/baskets - List user's baskets
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return errorResponse('Unauthorized', 401)
    }

    const baskets = await prisma.basket.findMany({
      where: { userId: session.user.id },
      include: {
        items: {
          include: {
            product: true,
            preferredStore: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    })

    return successResponse(baskets)
  } catch (error) {
    return errorResponse('Failed to fetch baskets', 500)
  }
}

// POST /api/baskets - Create new basket
const createBasketSchema = z.object({
  title: z.string().min(1).max(100),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return errorResponse('Unauthorized', 401)
    }

    const body = await request.json()
    const data = createBasketSchema.parse(body)

    const basket = await prisma.basket.create({
      data: {
        userId: session.user.id,
        title: data.title,
      },
    })

    return successResponse(basket, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Invalid data: ' + error.message, 400)
    }
    return errorResponse('Failed to create basket', 500)
  }
}
