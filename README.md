# ☀️ SolarCard

**Smart Shopping Platform — MVP**

Единая платформа скидок и умных покупок для Германии.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Auth:** NextAuth.js
- **Styling:** Tailwind CSS

## Quick Start

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка окружения

```bash
cp .env.example .env
```

Отредактируйте `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/solarcard"
NEXTAUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. База данных

```bash
# Создать базу данных
createdb solarcard

# Применить схему
npm run db:push

# Заполнить тестовыми данными
npm run db:seed
```

### 4. Запуск

```bash
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000)

## Тестовые аккаунты

После `npm run db:seed`:

| Тип | Email | Пароль |
|-----|-------|--------|
| User | test@example.com | test1234 |
| Admin | admin@solarcard.de | admin123 |

## Структура проекта

```
solarcard/
├── app/
│   ├── api/           # API routes
│   │   ├── auth/      # Authentication
│   │   ├── cities/    # Cities CRUD
│   │   ├── stores/    # Stores CRUD
│   │   ├── products/  # Products dictionary
│   │   ├── offers/    # Offers CRUD
│   │   ├── baskets/   # User baskets
│   │   ├── card/      # SolarCard QR
│   │   └── health/    # Health check
│   ├── (auth)/        # Auth pages
│   │   ├── login/
│   │   └── register/
│   └── (main)/        # Main app pages
│       ├── offers/
│       ├── basket/
│       └── card/
├── lib/
│   ├── prisma.ts      # Prisma client
│   ├── auth.ts        # NextAuth config
│   └── utils.ts       # Utility functions
├── prisma/
│   ├── schema.prisma  # Database schema
│   └── seed.ts        # Test data
└── types/
    └── next-auth.d.ts # Type extensions
```

## API Endpoints

| Method | Endpoint | Описание |
|--------|----------|----------|
| GET | /api/health | Health check |
| GET | /api/cities | Список городов |
| POST | /api/cities | Создать город |
| GET | /api/stores | Список магазинов |
| POST | /api/stores | Создать магазин |
| GET | /api/products | Справочник товаров |
| POST | /api/products | Добавить товар |
| GET | /api/offers | Активные акции |
| POST | /api/offers | Создать акцию |
| GET | /api/baskets | Корзины пользователя |
| POST | /api/baskets | Создать корзину |
| GET | /api/card | SolarCard с QR |
| POST | /api/auth/register | Регистрация |

## Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Production server
npm run lint         # ESLint
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to DB
npm run db:migrate   # Create migration
npm run db:seed      # Seed test data
npm run db:studio    # Prisma Studio
```

## MVP Scope

### ✅ Included
- User registration & auth
- City selection
- Offers list with filters
- Shopping basket
- SolarCard QR generation

### ❌ Not included (Phase 2+)
- Mobile app
- Payment integration
- ML recommendations
- Gas stations
- Loyalty points

---

**SolarCard MVP — v0.1.0**
