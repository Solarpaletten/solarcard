# SOLAR RENDERING RULES v1.0

Строгая матрица рендеринга для всех страниц проекта.

---

## 1. Правило

**Каждая страница обязана явно объявить режим рендеринга.**

```typescript
// В начале файла, после imports
export const dynamic = 'force-dynamic' // или 'auto'
```

❌ Отсутствие `dynamic` — запрещено.

---

## 2. Режимы

| Режим | Поведение | Когда использовать |
|-------|-----------|-------------------|
| `'force-dynamic'` | Всегда server render | Auth, user data, real-time |
| `'auto'` | Next.js решает | Public static pages |
| `'force-static'` | ❌ НЕ ИСПОЛЬЗОВАТЬ | — |
| `'error'` | ❌ НЕ ИСПОЛЬЗОВАТЬ | — |

---

## 3. Матрица по категориям

### 3.1. Public Pages

| Страница | Режим | Причина |
|----------|-------|---------|
| `/` (landing) | `auto` | Статический контент |
| `/login` | `auto` | Форма без данных |
| `/register` | `auto` | Форма без данных |

```typescript
// app/page.tsx
export const dynamic = 'auto'
```

### 3.2. User Pages (требуют auth)

| Страница | Режим | Причина |
|----------|-------|---------|
| `/offers` | `force-dynamic` | User session, filters |
| `/basket` | `force-dynamic` | User data |
| `/card` | `force-dynamic` | User QR token |

```typescript
// app/offers/page.tsx
export const dynamic = 'force-dynamic'
```

### 3.3. Admin Pages

| Страница | Режим | Причина |
|----------|-------|---------|
| `/admin/**` | `force-dynamic` | Admin session, CRUD |

```typescript
// app/admin/page.tsx
export const dynamic = 'force-dynamic'
```

### 3.4. API Routes

| Route | Режим | Причина |
|-------|-------|---------|
| `/api/**` | `force-dynamic` | Всегда server |

```typescript
// app/api/*/route.ts
export const dynamic = 'force-dynamic'
```

---

## 4. Полная таблица проекта

| Path | dynamic | 'use client' | Auth |
|------|---------|--------------|------|
| `/` | `auto` | ❌ | ❌ |
| `/login` | `auto` | ✅ | ❌ |
| `/register` | `auto` | ✅ | ❌ |
| `/offers` | `force-dynamic` | ✅ | ✅ |
| `/basket` | `force-dynamic` | ✅ | ✅ |
| `/card` | `force-dynamic` | ✅ | ✅ |
| `/admin/**` | `force-dynamic` | ✅ | ✅ (admin) |
| `/api/**` | `force-dynamic` | ❌ | varies |

---

## 5. Шаблон страницы

### Public Page (auto)

```typescript
// app/login/page.tsx
'use client'

export const dynamic = 'auto'

export default function LoginPage() {
  // No auth check needed
  return (...)
}
```

### Protected Page (force-dynamic)

```typescript
// app/offers/page.tsx
'use client'

export const dynamic = 'force-dynamic'

import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'

export default function OffersPage() {
  const { status } = useSession()
  
  if (status === 'loading') return <Loading />
  if (status === 'unauthenticated') redirect('/login')
  
  return (...)
}
```

### API Route (force-dynamic)

```typescript
// app/api/offers/route.ts
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  // Server logic
}
```

---

## 6. Проверка (Checklist)

При создании/review страницы:

- [ ] `export const dynamic` присутствует?
- [ ] Режим соответствует категории?
- [ ] Если `force-dynamic` — есть auth check?
- [ ] Нет `headers()` / `cookies()` в client pages?

---

## 7. Ошибки и решения

| Ошибка | Причина | Решение |
|--------|---------|---------|
| `headers() called in prerender` | Нет `dynamic` | Добавить `force-dynamic` |
| `cookies() in static page` | Нет `dynamic` | Добавить `force-dynamic` |
| `Dynamic server usage` | Implicit dynamic | Явно указать режим |

---

**Правило:** Сначала `dynamic`, потом код.
