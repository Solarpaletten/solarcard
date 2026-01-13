// app/api/cities/route.ts

export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/utils'
import { z } from 'zod'

// GET /api/cities - List all active cities
export async function GET() {
  try {
    const cities = await prisma.city.findMany({
      where: { isActive: true },
      orderBy: { cityName: 'asc' },
    })
    return successResponse(cities)
  } catch (error) {
    return errorResponse('Failed to fetch cities', 500)
  }
}

// POST /api/cities - Create new city (admin only)
const createCitySchema = z.object({
  countryCode: z.string().length(2),
  cityName: z.string().min(1).max(100),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = createCitySchema.parse(body)

    const city = await prisma.city.create({
      data: {
        countryCode: data.countryCode.toUpperCase(),
        cityName: data.cityName,
      },
    })

    return successResponse(city, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Invalid data: ' + error.message, 400)
    }
    return errorResponse('Failed to create city', 500)
  }
}
