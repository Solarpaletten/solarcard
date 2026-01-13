// app/api/auth/register/route.ts

export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { hash } from 'bcryptjs'
import prisma from '@/lib/prisma'
import { generateQrToken } from '@/lib/utils'
import { successResponse, errorResponse } from '@/lib/utils'
import { z } from 'zod'
import { Prisma } from '@prisma/client'

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  cityId: z.string().uuid().nullable().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = registerSchema.parse(body)

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    })

    if (existingUser) {
      return errorResponse('E-Mail bereits registriert', 409)
    }

    // Verify city if provided
    if (data.cityId) {
      const city = await prisma.city.findUnique({ where: { id: data.cityId } })
      if (!city) {
        return errorResponse('Stadt nicht gefunden', 404)
      }
    }

    // Hash password
    const passwordHash = await hash(data.password, 12)

    // Create user with SolarCard in transaction
    const user = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const newUser = await tx.user.create({
        data: {
          email: data.email,
          passwordHash,
          cityId: data.cityId || null,
        },
      })

      // Create SolarCard automatically
      await tx.solarCard.create({
        data: {
          userId: newUser.id,
          qrToken: generateQrToken(),
        },
      })

      return newUser
    })

    return successResponse(
      { id: user.id, email: user.email },
      201
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Ungültige Daten: ' + error.message, 400)
    }
    console.error('Registration error:', error)
    return errorResponse('Registrierung fehlgeschlagen', 500)
  }
}
