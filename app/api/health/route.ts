// app/api/health/route.ts

export const dynamic = 'force-dynamic'

import prisma from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/utils'

export async function GET() {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`

    return successResponse({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: 'connected',
    })
  } catch (error) {
    return errorResponse('Database connection failed', 503)
  }
}
