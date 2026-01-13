// app/page.tsx
import Link from 'next/link'

export const dynamic = 'auto'

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-solar-600">☀️ SolarCard</h1>
          <div className="space-x-4">
            <Link href="/login" className="btn-secondary">
              Anmelden
            </Link>
            <Link href="/register" className="btn-primary">
              Registrieren
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-2xl text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Intelligenter einkaufen.
            <br />
            <span className="text-solar-600">Weniger ausgeben.</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Alle Angebote Ihrer Stadt an einem Ort. 
            Planen Sie Ihren Einkauf vorab und sparen Sie Zeit und Geld.
          </p>
          <Link href="/register" className="btn-primary text-lg px-8 py-3">
            Jetzt starten — kostenlos
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="card text-center">
              <div className="text-4xl mb-4">🛒</div>
              <h3 className="font-semibold text-lg mb-2">Alle Angebote</h3>
              <p className="text-gray-600">
                Lidl, Kaufland, Penny, Netto — alles an einem Ort
              </p>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">📋</div>
              <h3 className="font-semibold text-lg mb-2">Einkaufsliste</h3>
              <p className="text-gray-600">
                Planen Sie vorab, kaufen Sie gezielt
              </p>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">💳</div>
              <h3 className="font-semibold text-lg mb-2">SolarCard</h3>
              <p className="text-gray-600">
                Ihr persönlicher QR-Code für Vorteile
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-100 py-8 px-4">
        <div className="max-w-6xl mx-auto text-center text-gray-600">
          <p>© 2025 SolarCard. MVP — Pilotprojekt Deutschland.</p>
        </div>
      </footer>
    </div>
  )
}
