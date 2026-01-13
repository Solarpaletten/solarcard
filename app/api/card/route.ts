// app/api/card/route.ts

export const dynamic = 'force-dynamic'

import { getServerSession } from 'next-auth'
import prisma from '@/lib/prisma'
import { authOptions } from '@/lib/auth'
import { generateQrCodeDataUrl, generateQrToken } from '@/lib/utils'
import { successResponse, errorResponse } from '@/lib/utils'

// GET /api/card - Get user's SolarCard with QR code
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return errorResponse('Unauthorized', 401)
    }

    let solarCard = await prisma.solarCard.findUnique({
      where: { userId: session.user.id },
    })

    // Create SolarCard if doesn't exist
    if (!solarCard) {
      solarCard = await prisma.solarCard.create({
        data: {
          userId: session.user.id,
          qrToken: generateQrToken(),
        },
      })
    }

    // Generate QR code data URL
    const qrCodeUrl = await generateQrCodeDataUrl(solarCard.qrToken)

    return successResponse({
      qrToken: solarCard.qrToken,
      qrCodeUrl,
      isActive: solarCard.isActive,
      createdAt: solarCard.createdAt,
    })
  } catch (error) {
    console.error('Card fetch error:', error)
    return errorResponse('Fehler beim Laden der Karte', 500)
  }
}
