# SOLAR PROJECT TEMPLATE v1.0

Эталонная структура проекта SolarCard.

---

## 1. Принцип

**Плоская архитектура. Zero magic. 100% control.**

---

## 2. Запрещённые паттерны

```
❌ (route groups)     → app/(auth)/login/
❌ src/               → src/app/
❌ Nested layouts     → app/(main)/layout.tsx
❌ Parallel routes    → app/@modal/
❌ Intercepting       → app/(.)photo/
```

---

## 3. Разрешённые паттерны

```
✅ app/login/page.tsx
✅ app/offers/page.tsx
✅ app/api/offers/route.ts
✅ app/api/offers/[id]/route.ts
```

---

## 4. Эталонная структура

```
solarcard/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Landing (/)
│   ├── globals.css             # Global styles
│   │
│   ├── login/
│   │   └── page.tsx            # /login
│   │
│   ├── register/
│   │   └── page.tsx            # /register
│   │
│   ├── offers/
│   │   └── page.tsx            # /offers
│   │
│   ├── basket/
│   │   └── page.tsx            # /basket
│   │
│   ├── card/
│   │   └── page.tsx            # /card
│   │
│   ├── admin/
│   │   ├── page.tsx            # /admin
│   │   ├── offers/
│   │   │   └── page.tsx        # /admin/offers
│   │   ├── stores/
│   │   │   └── page.tsx        # /admin/stores
│   │   ├── products/
│   │   │   └── page.tsx        # /admin/products
│   │   └── queue/
│   │       └── page.tsx        # /admin/queue
│   │
│   └── api/
│       ├── auth/
│       │   ├── route.ts        # NextAuth handler
│       │   └── register/
│       │       └── route.ts    # POST /api/auth/register
│       │
│       ├── cities/
│       │   └── route.ts        # GET, POST /api/cities
│       │
│       ├── stores/
│       │   ├── route.ts        # GET, POST /api/stores
│       │   └── [id]/
│       │       └── route.ts    # GET, PUT, DELETE /api/stores/[id]
│       │
│       ├── products/
│       │   ├── route.ts        # GET, POST /api/products
│       │   └── [id]/
│       │       └── route.ts    # GET, PUT, DELETE /api/products/[id]
│       │
│       ├── offers/
│       │   ├── route.ts        # GET, POST /api/offers
│       │   └── [id]/
│       │       └── route.ts    # GET, PUT, DELETE /api/offers/[id]
│       │
│       ├── baskets/
│       │   ├── route.ts        # GET, POST /api/baskets
│       │   └── [id]/
│       │       ├── route.ts    # GET, PUT, DELETE /api/baskets/[id]
│       │       └── items/
│       │           └── route.ts # POST /api/baskets/[id]/items
│       │
│       ├── card/
│       │   └── route.ts        # GET /api/card
│       │
│       └── health/
│           └── route.ts        # GET /api/health
│
├── lib/
│   ├── prisma.ts               # Prisma client singleton
│   ├── auth.ts                 # NextAuth configuration
│   ├── utils.ts                # Utility functions
│   └── providers.tsx           # Client providers (SessionProvider)
│
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── seed.ts                 # Seed data
│
├── types/
│   └── next-auth.d.ts          # Type extensions
│
├── docs/
│   ├── SOLAR_STACK.md
│   ├── SOLAR_RENDERING_RULES.md
│   ├── SOLAR_PAGE_CONTRACT.md
│   ├── SOLAR_API_CONTRACT.md
│   └── SOLAR_PROJECT_TEMPLATE.md
│
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.js
├── postcss.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## 5. Маршрутизация

| Path | File | Type |
|------|------|------|
| `/` | `app/page.tsx` | Public |
| `/login` | `app/login/page.tsx` | Public |
| `/register` | `app/register/page.tsx` | Public |
| `/offers` | `app/offers/page.tsx` | Protected |
| `/basket` | `app/basket/page.tsx` | Protected |
| `/card` | `app/card/page.tsx` | Protected |
| `/admin` | `app/admin/page.tsx` | Admin |
| `/admin/offers` | `app/admin/offers/page.tsx` | Admin |
| `/api/offers` | `app/api/offers/route.ts` | API |
| `/api/offers/[id]` | `app/api/offers/[id]/route.ts` | API |

---

## 6. Файлы lib/

### lib/prisma.ts

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma
```

### lib/utils.ts

```typescript
export function successResponse<T>(data: T, status = 200) {
  return Response.json({ success: true, data }, { status })
}

export function errorResponse(message: string, status = 400) {
  return Response.json({ success: false, error: message }, { status })
}

// ... other utilities
```

### lib/providers.tsx

```typescript
'use client'

import { SessionProvider } from 'next-auth/react'

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>
}
```

---

## 7. Именование

| Тип | Формат | Пример |
|-----|--------|--------|
| Page | `PascalCase + Page` | `OffersPage` |
| API Schema | `camelCase + Schema` | `createOfferSchema` |
| Component | `PascalCase` | `OfferCard` |
| Utility | `camelCase` | `formatPrice` |
| Type/Interface | `PascalCase` | `Offer`, `CreateOfferInput` |

---

## 8. Checklist нового проекта

- [ ] Структура соответствует шаблону?
- [ ] Нет route groups?
- [ ] Нет src/?
- [ ] lib/ содержит prisma, auth, utils?
- [ ] docs/ содержит Solar Stack документы?
- [ ] Все pages имеют `dynamic`?
- [ ] Все API routes имеют `dynamic`?

---

**Правило:** Структура = дисциплина. Дисциплина = предсказуемость.
