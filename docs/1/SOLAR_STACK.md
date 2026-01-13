# SOLAR STACK v1.0

Архитектурный слой дисциплины поверх Next.js 14.

---

## 1. Что это

Solar Stack — набор **обязательных правил**, которые устраняют неопределённость Next.js и делают поведение проекта **предсказуемым**.

Next.js — runtime. Solar Stack — архитектура.

---

## 2. Проблемы, которые решает

| Проблема Next.js | Решение Solar Stack |
|------------------|---------------------|
| Implicit SSG/SSR | Явный `dynamic` в каждой странице |
| Prerender errors | Запрет на implicit prerender |
| headers/cookies magic | Только в API routes |
| Build vs Dev расхождения | Единое поведение через явные директивы |
| Route groups complexity | Плоская структура |

---

## 3. Базовые принципы

### 3.1. Явность

```
❌ Implicit behavior
✅ Explicit declaration
```

Каждое поведение **объявлено в коде**.

### 3.2. Предсказуемость

```
❌ "Работает в dev, падает в build"
✅ Одинаковое поведение везде
```

### 3.3. Плоская структура

```
❌ (route groups), src/, nested abstractions
✅ app/page.tsx, app/offers/page.tsx
```

---

## 4. Обязательные правила

### 4.1. Rendering

Каждая страница **обязана** иметь:

```typescript
export const dynamic = 'force-dynamic' // или 'auto'
```

См. → `SOLAR_RENDERING_RULES.md`

### 4.2. SessionProvider (КРИТИЧНО)

`app/layout.tsx` **ОБЯЗАН** содержать `<Providers>`:

```typescript
// app/layout.tsx
import { Providers } from '@/lib/providers'

export const dynamic = 'force-dynamic'

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
```

Без этого `useSession()` = `undefined` на build.

### 4.2. Pages

Контракт для `page.tsx`:

- Явный `dynamic`
- Проверка `useSession` status
- Нет server logic в client pages

См. → `SOLAR_PAGE_CONTRACT.md`

### 4.3. API Routes

Контракт для `route.ts`:

- Server-only
- Zod validation
- Standard responses
- No raw Prisma errors

См. → `SOLAR_API_CONTRACT.md`

### 4.4. Auth (CLIENT-ONLY PATTERN)

**Проблема:** Next.js 14 prerender вызывает `useSession()` без `SessionProvider` → `undefined`.

**Решение:** Client-only guard.

```typescript
// ОБЯЗАТЕЛЬНО для страниц с useSession()
const [mounted, setMounted] = useState(false)

useEffect(() => {
  setMounted(true)
}, [])

// Hooks вызываются всегда
const sessionResult = useSession()

// Данные используются только после mount
const session = mounted ? sessionResult?.data : null
const status = mounted ? sessionResult?.status : 'loading'

// Guard первый рендер
if (!mounted) return <Loading />
```

См. → `SOLAR_PAGE_CONTRACT.md` (раздел 4.3)

### 4.5. Data Access

```
Page → API Route → Prisma → DB
```

Никогда:
```
Page → Prisma напрямую (в client components)
```

### 4.6. Error Handling

API:
```typescript
try {
  // logic
  return successResponse(data)
} catch (error) {
  return errorResponse('Message', 500)
}
```

Pages:
```typescript
// Error boundaries + user-friendly messages
```

---

## 5. Anti-patterns (ЗАПРЕЩЕНО)

| Anti-pattern | Почему запрещено |
|--------------|------------------|
| Layout без `<Providers>` | `useSession()` = undefined на build |
| Page без `dynamic` | Непредсказуемый prerender |
| API без zod schema | Неконтролируемый input |
| `useSession()` без проверки status | Race conditions |
| `headers()` / `cookies()` в pages | Build errors |
| Route groups `(auth)` `(main)` | Скрытая сложность |
| Полагаться на Next.js defaults | Разное поведение dev/build |
| Raw Prisma errors в response | Information leak |
| Server logic в 'use client' | Runtime errors |

---

## 6. Структура проекта

См. → `SOLAR_PROJECT_TEMPLATE.md`

---

## 7. Документы Solar Stack

| Документ | Назначение |
|----------|------------|
| `SOLAR_STACK.md` | Главный документ (этот) |
| `SOLAR_RENDERING_RULES.md` | Матрица рендеринга |
| `SOLAR_PAGE_CONTRACT.md` | Контракт страниц |
| `SOLAR_API_CONTRACT.md` | Контракт API |
| `SOLAR_PROJECT_TEMPLATE.md` | Эталонная структура |

---

## 8. Версионирование

- **v1.0** — Initial Solar Stack for SolarCard MVP
- Runtime: Next.js 14 (App Router)
- Target: Production-grade predictability

---

**Solar Stack = Discipline Layer over Next.js**
