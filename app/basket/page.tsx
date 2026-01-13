// app/(main)/basket/page.tsx
'use client'

import Link from 'next/link'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'


interface BasketItem {
  id: string
  quantity: number
  product: { canonicalName: string; category: string }
  preferredStore: { brand: string } | null
}

interface Basket {
  id: string
  title: string
  status: string
  items: BasketItem[]
}

export default function BasketPage() {
  const { data: session, status } = useSession()
  const [baskets, setBaskets] = useState<Basket[]>([])
  const [newBasketTitle, setNewBasketTitle] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/baskets')
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setBaskets(data.data)
          }
        })
        .finally(() => setLoading(false))
    } else if (status === 'unauthenticated') {
      setLoading(false)
    }
  }, [status])

  const createBasket = async () => {
    if (!newBasketTitle.trim()) return

    const res = await fetch('/api/baskets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newBasketTitle }),
    })

    const data = await res.json()
    if (data.success) {
      setBaskets([data.data, ...baskets])
      setNewBasketTitle('')
    }
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card text-center">
          <p className="text-gray-600 mb-4">Bitte melden Sie sich an, um Ihre Warenkörbe zu sehen.</p>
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
            <Link href="/card" className="text-gray-600 hover:text-solar-600">
              💳 Karte
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Meine Warenkörbe</h1>

        {/* Create New Basket */}
        <div className="card mb-6">
          <h2 className="font-semibold mb-3">Neuen Warenkorb erstellen</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={newBasketTitle}
              onChange={(e) => setNewBasketTitle(e.target.value)}
              placeholder="z.B. Wocheneinkauf, Familienkorb..."
              className="input-field flex-1"
            />
            <button onClick={createBasket} className="btn-primary">
              Erstellen
            </button>
          </div>
        </div>

        {/* Baskets List */}
        {loading ? (
          <p className="text-gray-500">Wird geladen...</p>
        ) : baskets.length === 0 ? (
          <div className="card text-center py-8">
            <p className="text-gray-500">Sie haben noch keine Warenkörbe.</p>
            <p className="text-gray-400 text-sm mt-2">
              Erstellen Sie einen Warenkorb, um Produkte zu sammeln.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {baskets.map((basket) => (
              <div key={basket.id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{basket.title}</h3>
                    <p className="text-sm text-gray-500">
                      {basket.items.length} Artikel
                    </p>
                  </div>
                  <span className={`badge ${
                    basket.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                    basket.status === 'DRAFT' ? 'bg-gray-100 text-gray-800' :
                    'bg-gray-100 text-gray-500'
                  }`}>
                    {basket.status}
                  </span>
                </div>

                {basket.items.length > 0 && (
                  <ul className="divide-y">
                    {basket.items.slice(0, 5).map((item) => (
                      <li key={item.id} className="py-2 flex justify-between">
                        <span>{item.product.canonicalName}</span>
                        <span className="text-gray-500">× {item.quantity}</span>
                      </li>
                    ))}
                    {basket.items.length > 5 && (
                      <li className="py-2 text-gray-400 text-sm">
                        + {basket.items.length - 5} weitere Artikel
                      </li>
                    )}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
