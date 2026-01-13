// lib/utils.ts
import { randomBytes } from 'crypto'
import QRCode from 'qrcode'

/**
 * Generate unique QR token for SolarCard
 */
export function generateQrToken(): string {
  return randomBytes(32).toString('hex')
}

/**
 * Generate QR code as data URL
 */
export async function generateQrCodeDataUrl(token: string): Promise<string> {
  try {
    return await QRCode.toDataURL(token, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    })
  } catch (error) {
    throw new Error('Failed to generate QR code')
  }
}

/**
 * Format price for display
 */
export function formatPrice(price: number | string, currency = '€'): string {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price
  return `${numPrice.toFixed(2)} ${currency}`
}

/**
 * Calculate discount percentage
 */
export function calculateDiscount(oldPrice: number, newPrice: number): number {
  if (oldPrice <= 0) return 0
  return Math.round(((oldPrice - newPrice) / oldPrice) * 100)
}

/**
 * Check if offer is valid today
 */
export function isOfferValid(validFrom: Date, validTo: Date): boolean {
  const now = new Date()
  return now >= validFrom && now <= validTo
}

/**
 * Standard API response helpers
 */
export function successResponse<T>(data: T, status = 200) {
  return Response.json({ success: true, data }, { status })
}

export function errorResponse(message: string, status = 400) {
  return Response.json({ success: false, error: message }, { status })
}


