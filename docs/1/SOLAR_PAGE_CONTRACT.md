# SOLAR PAGE CONTRACT v1.0

Обязательный контракт для всех `page.tsx` и `layout.tsx`.

---

## 1. Структура файла

```typescript
// 1. Directive (if client)
'use client'

// 2. Dynamic mode (ОБЯЗАТЕЛЬНО)
export const dynamic = 'force-dynamic'

// 3. Imports
import { ... } from '...'

// 4. Types (if needed)
interface Props { ... }

// 5. Component
export default function PageName() {
  // 6. Auth check (if protected)
  // 7. State
  // 8. Effects
  // 9. Handlers
  // 10. Render
}
```

---

## 2. Обязательные элементы

### 2.1. Dynamic mode

```typescript
// ОБЯЗАТЕЛЬНО в каждой странице
export const dynamic = 'force-dynamic' // или 'auto'
```

### 2.2. Client directive (если интерактивная)

```typescript
'use client' // первая строка файла
```

### 2.3. Auth check (если protected)

```typescript
const { data: session, status } = useSession()

// ОБЯЗАТЕЛЬНЫЕ проверки
if (status === 'loading') {
  return <div>Wird geladen...</div>
}

if (status === 'unauthenticated') {
  redirect('/login')
}
```

---

## 3. Запрещено в Pages

| Запрещено | Причина | Альтернатива |
|-----------|---------|--------------|
| `headers()` | Build error | Использовать API route |
| `cookies()` | Build error | Использовать NextAuth |
| Direct Prisma calls | Client exposure | Через API routes |
| Server actions в client | Complexity | API routes |
| Отсутствие `dynamic` | Unpredictable | Всегда указывать |

---

## 4. Шаблоны по типам

### 4.1. Public Page (Landing)

```typescript
// app/page.tsx
import Link from 'next/link'

export const dynamic = 'auto'

export default function HomePage() {
  return (
    <div>
      <h1>SolarCard</h1>
      <Link href="/login">Anmelden</Link>
      <Link href="/register">Registrieren</Link>
    </div>
  )
}
```

### 4.2. Auth Page (Login/Register)

```typescript
// app/login/page.tsx
'use client'

export const dynamic = 'auto'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError(result.error)
    } else {
      router.push('/offers')
    }
    
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      {/* form fields */}
    </form>
  )
}
```

### 4.3. Protected Page (User) — CLIENT-ONLY PATTERN

**ВАЖНО:** Next.js 14 пытается prerender client components. `useSession()` вернёт `undefined` при prerender. Используйте **client-only guard**.

```typescript
// app/offers/page.tsx
'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

interface Offer {
  id: string
  // ...
}

export default function OffersPage() {
  // 1. CLIENT-ONLY GUARD (обязательно!)
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])

  // 2. Hooks — вызываются ВСЕГДА (правила React)
  const sessionResult = useSession()
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)

  // 3. Извлекаем данные БЕЗОПАСНО
  const session = mounted ? sessionResult?.data : null
  const status = mounted ? sessionResult?.status : 'loading'

  // 4. Data fetching — только после mount
  useEffect(() => {
    if (!mounted) return
    if (status !== 'authenticated') return

    fetch('/api/offers')
      .then(res => res.json())
      .then(data => {
        if (data.success) setOffers(data.data)
      })
      .finally(() => setLoading(false))
  }, [mounted, status])

  // 5. Server-side render: показываем loading
  if (!mounted || status === 'loading') {
    return <div>Wird geladen...</div>
  }

  // 6. Auth guard
  if (status === 'unauthenticated') {
    return <div>Bitte anmelden</div>
  }

  // 7. Render
  return (
    <div>
      {loading ? (
        <p>Wird geladen...</p>
      ) : (
        <ul>
          {offers.map(offer => (
            <li key={offer.id}>{/* ... */}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
```

### 4.4. Admin Page

```typescript
// app/admin/page.tsx
'use client'

export const dynamic = 'force-dynamic'

import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'

export default function AdminPage() {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return <div>Wird geladen...</div>
  }

  if (status === 'unauthenticated') {
    redirect('/login')
  }

  // Admin role check
  if (session?.user?.role !== 'ADMIN') {
    redirect('/offers')
  }

  return (
    <div>
      <h1>Admin Panel</h1>
      {/* Admin content */}
    </div>
  )
}
```

---

## 5. Layout Contract (КРИТИЧНО)

```typescript
// app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/lib/providers'

export const dynamic = 'force-dynamic'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SolarCard',
  description: 'Smart Shopping Platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="de">
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
```

### ⚠️ ОБЯЗАТЕЛЬНО:

- `<Providers>` **ДОЛЖЕН** обернуть `{children}`
- Без этого `useSession()` = `undefined` на build
- `export const dynamic = 'force-dynamic'` в layout

---

## 6. Checklist

При создании страницы:

- [ ] `export const dynamic` указан?
- [ ] `'use client'` если интерактивная?
- [ ] Auth check если protected?
- [ ] Loading state обработан?
- [ ] Error state обработан?
- [ ] Нет запрещённых вызовов?
- [ ] Types определены?

---

**Правило:** Контракт — не рекомендация, а требование.
