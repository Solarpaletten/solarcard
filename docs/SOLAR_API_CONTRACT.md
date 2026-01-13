# SOLAR API CONTRACT v1.0

Обязательный контракт для всех `app/api/**/route.ts`.

---

## 1. Структура файла

```typescript
// 1. Dynamic mode
export const dynamic = 'force-dynamic'

// 2. Imports
import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/utils'
import { z } from 'zod'

// 3. Schema (for POST/PUT/PATCH)
const createSchema = z.object({
  // fields
})

// 4. GET handler
export async function GET(request: NextRequest) {
  // implementation
}

// 5. POST handler
export async function POST(request: NextRequest) {
  // implementation
}
```

---

## 2. Обязательные элементы

### 2.1. Dynamic mode

```typescript
export const dynamic = 'force-dynamic'
```

### 2.2. Standard response helpers

```typescript
import { successResponse, errorResponse } from '@/lib/utils'

// Success
return successResponse(data, 200)
return successResponse(created, 201)

// Error
return errorResponse('Message', 400)
return errorResponse('Not found', 404)
return errorResponse('Server error', 500)
```

### 2.3. Zod validation (для write operations)

```typescript
const schema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  // ...
})

// В handler
const data = schema.parse(body)
```

---

## 3. Запрещено в API Routes

| Запрещено | Причина | Альтернатива |
|-----------|---------|--------------|
| Raw Prisma errors | Info leak | Catch + generic error |
| `return new Response(...)` | Inconsistent | `successResponse/errorResponse` |
| No validation | Security | Zod schemas |
| No try/catch | Unhandled errors | Always wrap |
| Direct auth without check | Security | `getServerSession` |

---

## 4. Response Format

### Success

```json
{
  "success": true,
  "data": { ... }
}
```

### Error

```json
{
  "success": false,
  "error": "Human readable message"
}
```

### Implementation

```typescript
// lib/utils.ts
export function successResponse<T>(data: T, status = 200) {
  return Response.json({ success: true, data }, { status })
}

export function errorResponse(message: string, status = 400) {
  return Response.json({ success: false, error: message }, { status })
}
```

---

## 5. Шаблоны

### 5.1. Public GET (list)

```typescript
// app/api/cities/route.ts
export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/utils'

export async function GET() {
  try {
    const cities = await prisma.city.findMany({
      where: { isActive: true },
      orderBy: { cityName: 'asc' },
    })
    
    return successResponse(cities)
  } catch (error) {
    console.error('Cities fetch error:', error)
    return errorResponse('Failed to fetch cities', 500)
  }
}
```

### 5.2. Public POST (create)

```typescript
// app/api/cities/route.ts
import { z } from 'zod'

const createCitySchema = z.object({
  countryCode: z.string().length(2),
  cityName: z.string().min(1).max(100),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = createCitySchema.parse(body)

    const city = await prisma.city.create({
      data: {
        countryCode: data.countryCode.toUpperCase(),
        cityName: data.cityName,
      },
    })

    return successResponse(city, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Invalid data: ' + error.message, 400)
    }
    console.error('City create error:', error)
    return errorResponse('Failed to create city', 500)
  }
}
```

### 5.3. Protected GET (with auth)

```typescript
// app/api/baskets/route.ts
export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import prisma from '@/lib/prisma'
import { authOptions } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'

export async function GET() {
  try {
    // Auth check
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return errorResponse('Unauthorized', 401)
    }

    const baskets = await prisma.basket.findMany({
      where: { userId: session.user.id },
      include: { items: true },
    })

    return successResponse(baskets)
  } catch (error) {
    console.error('Baskets fetch error:', error)
    return errorResponse('Failed to fetch baskets', 500)
  }
}
```

### 5.4. Protected POST (with auth + validation)

```typescript
// app/api/baskets/route.ts
import { z } from 'zod'

const createBasketSchema = z.object({
  title: z.string().min(1).max(100),
})

export async function POST(request: NextRequest) {
  try {
    // Auth check
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return errorResponse('Unauthorized', 401)
    }

    // Validation
    const body = await request.json()
    const data = createBasketSchema.parse(body)

    // Create
    const basket = await prisma.basket.create({
      data: {
        userId: session.user.id,
        title: data.title,
      },
    })

    return successResponse(basket, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Invalid data: ' + error.message, 400)
    }
    console.error('Basket create error:', error)
    return errorResponse('Failed to create basket', 500)
  }
}
```

### 5.5. Dynamic route [id]

```typescript
// app/api/offers/[id]/route.ts
export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/utils'

interface Params {
  params: { id: string }
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const offer = await prisma.offer.findUnique({
      where: { id: params.id },
      include: { store: true, product: true },
    })

    if (!offer) {
      return errorResponse('Offer not found', 404)
    }

    return successResponse(offer)
  } catch (error) {
    console.error('Offer fetch error:', error)
    return errorResponse('Failed to fetch offer', 500)
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return errorResponse('Unauthorized', 401)
    }

    await prisma.offer.delete({
      where: { id: params.id },
    })

    return successResponse({ deleted: true })
  } catch (error) {
    console.error('Offer delete error:', error)
    return errorResponse('Failed to delete offer', 500)
  }
}
```

---

## 6. Error Handling Matrix

| Ситуация | Status | Message |
|----------|--------|---------|
| Validation failed | 400 | "Invalid data: ..." |
| Not authenticated | 401 | "Unauthorized" |
| Not authorized | 403 | "Forbidden" |
| Not found | 404 | "[Entity] not found" |
| Already exists | 409 | "[Entity] already exists" |
| Server error | 500 | "Failed to [action]" |

---

## 7. Checklist

При создании API route:

- [ ] `export const dynamic = 'force-dynamic'`?
- [ ] Zod schema для POST/PUT/PATCH?
- [ ] `successResponse` / `errorResponse`?
- [ ] try/catch wrapper?
- [ ] Auth check если protected?
- [ ] Console.error для debugging?
- [ ] Нет raw Prisma errors в response?

---

**Правило:** API route = validation + auth + try/catch + standard response.
