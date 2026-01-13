// app/(main)/card/page.tsx
'use client'

import Link from 'next/link'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'


interface SolarCardData {
  qrToken: string
  qrCodeUrl: string
  isActive: boolean
}

export default function CardPage() {
  const { data: session, status } = useSession()
  const [cardData, setCardData] = useState<SolarCardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/card')
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setCardData(data.data)
          } else {
            setError(data.error)
          }
        })
        .catch(() => setError('Fehler beim Laden der Karte'))
        .finally(() => setLoading(false))
    } else if (status === 'unauthenticated') {
      setLoading(false)
    }
  }, [status])

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card text-center">
          <p className="text-gray-600 mb-4">Bitte melden Sie sich an, um Ihre SolarCard zu sehen.</p>
          <Link href="/login" className="btn-primary">
            Anmelden
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-xl font-bold text-solar-600">
            ☀️ SolarCard
          </Link>
          <nav className="flex items-center space-x-4">
            <Link href="/offers" className="text-gray-600 hover:text-solar-600">
              🏷️ Angebote
            </Link>
            <Link href="/basket" className="text-gray-600 hover:text-solar-600">
              🛒 Warenkorb
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6 text-center">Meine SolarCard</h1>

        {loading ? (
          <div className="card text-center py-8">
            <p className="text-gray-500">Wird geladen...</p>
          </div>
        ) : error ? (
          <div className="card text-center py-8">
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="btn-secondary"
            >
              Erneut versuchen
            </button>
          </div>
        ) : cardData ? (
          <div className="card text-center">
            {/* QR Code */}
            <div className="bg-white p-4 rounded-xl border-2 border-solar-200 inline-block mb-4">
              {cardData.qrCodeUrl ? (
                <img 
                  src={cardData.qrCodeUrl} 
                  alt="SolarCard QR Code"
                  className="w-64 h-64"
                />
              ) : (
                <div className="w-64 h-64 bg-gray-100 flex items-center justify-center">
                  <span className="text-gray-400">QR-Code wird generiert...</span>
                </div>
              )}
            </div>

            {/* Status */}
            <div className="mb-4">
              <span className={`badge ${
                cardData.isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {cardData.isActive ? '✓ Aktiv' : '✗ Inaktiv'}
              </span>
            </div>

            {/* Instructions */}
            <div className="text-left bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold mb-2">So verwenden Sie Ihre Karte:</h3>
              <ol className="text-sm text-gray-600 space-y-2">
                <li>1. Zeigen Sie diesen QR-Code an der Kasse</li>
                <li>2. Der Mitarbeiter scannt den Code</li>
                <li>3. Ihre Vorteile werden automatisch aktiviert</li>
              </ol>
            </div>

            {/* User Info */}
            <div className="mt-6 text-sm text-gray-500">
              <p>{session?.user?.email}</p>
              {session?.user?.cityName && (
                <p>📍 {session.user.cityName}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="card text-center py-8">
            <p className="text-gray-600 mb-4">
              Sie haben noch keine SolarCard.
            </p>
            <button className="btn-primary">
              SolarCard erstellen
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
