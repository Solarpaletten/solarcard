// app/(main)/offers/page.tsx
'use client'

import Link from 'next/link'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { formatPrice, calculateDiscount } from '@/lib/utils'

interface Offer {
  id: string
  price: number
  oldPrice: number | null
  validTo: string
  store: { brand: string }
  product: { canonicalName: string; category: string }
}

export default function OffersPage() {
  const { data: session } = useSession()
  const [offers, setOffers] = useState<Offer[]>([])
  const [stores, setStores] = useState<string[]>([])
  const [filterStore, setFilterStore] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const params = new URLSearchParams()
    if (session?.user?.cityId) {
      params.set('cityId', session.user.cityId)
    }
    if (filterStore) params.set('storeId', filterStore)
    if (filterCategory) params.set('category', filterCategory)

    fetch(`/api/offers?${params}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setOffers(data.data)
          // Extract unique store brands
          const uniqueStores = Array.from(
            new Set(
              data.data
                .map((o: Offer) => o.store?.brand)
                .filter(Boolean)
            )
          )
          setStores(uniqueStores as string[])
        }
      })
      .finally(() => setLoading(false))
  }, [session?.user?.cityId, filterStore, filterCategory])

  const categories = ['FRUIT', 'VEGETABLE', 'DAIRY', 'MEAT', 'BREAD', 'DRINK', 'SNACK']

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-xl font-bold text-solar-600">
            ☀️ SolarCard
          </Link>
          <nav className="flex items-center space-x-4">
            <Link href="/basket" className="text-gray-600 hover:text-solar-600">
              🛒 Warenkorb
            </Link>
            <Link href="/card" className="text-gray-600 hover:text-solar-600">
              💳 Karte
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Aktuelle Angebote</h1>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <select
            value={filterStore}
            onChange={(e) => setFilterStore(e.target.value)}
            className="input-field w-auto"
          >
            <option value="">Alle Geschäfte</option>
            {stores.map((store) => (
              <option key={store} value={store}>
                {store}
              </option>
            ))}
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="input-field w-auto"
          >
            <option value="">Alle Kategorien</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Offers Grid */}
        {loading ? (
          <p className="text-gray-500">Wird geladen...</p>
        ) : offers.length === 0 ? (
          <p className="text-gray-500">Keine Angebote gefunden.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {offers.map((offer) => (
              <div key={offer.id} className="card">
                <div className="flex justify-between items-start mb-2">
                  <span className="badge-store">{offer.store.brand}</span>
                  {offer.oldPrice && (
                    <span className="badge-discount">
                      -{calculateDiscount(Number(offer.oldPrice), Number(offer.price))}%
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-lg">{offer.product.canonicalName}</h3>
                <p className="text-sm text-gray-500 mb-2">{offer.product.category}</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-solar-600">
                    {formatPrice(offer.price)}
                  </span>
                  {offer.oldPrice && (
                    <span className="text-sm text-gray-400 line-through">
                      {formatPrice(offer.oldPrice)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Gültig bis: {new Date(offer.validTo).toLocaleDateString('de-DE')}
                </p>
                <button className="btn-primary w-full mt-4 text-sm">
                  + Zur Liste
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
