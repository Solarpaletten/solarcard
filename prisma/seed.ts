// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // 1. Create Cities
  const berlin = await prisma.city.upsert({
    where: { countryCode_cityName: { countryCode: 'DE', cityName: 'Berlin' } },
    update: {},
    create: { countryCode: 'DE', cityName: 'Berlin' },
  })

  const munich = await prisma.city.upsert({
    where: { countryCode_cityName: { countryCode: 'DE', cityName: 'München' } },
    update: {},
    create: { countryCode: 'DE', cityName: 'München' },
  })

  console.log('✅ Cities created')

  // 2. Create Stores
  const stores = await Promise.all([
    prisma.store.create({
      data: { name: 'Lidl Berlin Mitte', brand: 'Lidl', cityId: berlin.id, category: 'GROCERY' },
    }),
    prisma.store.create({
      data: { name: 'Kaufland Berlin', brand: 'Kaufland', cityId: berlin.id, category: 'GROCERY' },
    }),
    prisma.store.create({
      data: { name: 'Penny Berlin', brand: 'Penny', cityId: berlin.id, category: 'GROCERY' },
    }),
    prisma.store.create({
      data: { name: 'Netto Berlin', brand: 'Netto', cityId: berlin.id, category: 'GROCERY' },
    }),
    prisma.store.create({
      data: { name: 'Lidl München', brand: 'Lidl', cityId: munich.id, category: 'GROCERY' },
    }),
  ])

  console.log('✅ Stores created')

  // 3. Create Products (Dictionary)
  const products = await Promise.all([
    // Fruits
    prisma.product.create({ data: { canonicalName: 'Banana', category: 'FRUIT', unit: 'KG' } }),
    prisma.product.create({ data: { canonicalName: 'Apple', category: 'FRUIT', unit: 'KG' } }),
    prisma.product.create({ data: { canonicalName: 'Orange', category: 'FRUIT', unit: 'KG' } }),
    // Dairy
    prisma.product.create({ data: { canonicalName: 'Milk', category: 'DAIRY', unit: 'LITER' } }),
    prisma.product.create({ data: { canonicalName: 'Butter', category: 'DAIRY', unit: 'PIECE' } }),
    prisma.product.create({ data: { canonicalName: 'Cheese', category: 'DAIRY', unit: 'KG' } }),
    // Meat
    prisma.product.create({ data: { canonicalName: 'Chicken', category: 'MEAT', unit: 'KG' } }),
    prisma.product.create({ data: { canonicalName: 'Beef', category: 'MEAT', unit: 'KG' } }),
    // Bread
    prisma.product.create({ data: { canonicalName: 'Bread', category: 'BREAD', unit: 'PIECE' } }),
    // Drinks
    prisma.product.create({ data: { canonicalName: 'Orange Juice', category: 'DRINK', unit: 'LITER' } }),
    // Snacks
    prisma.product.create({ data: { canonicalName: 'Chocolate', category: 'SNACK', unit: 'PIECE' } }),
    prisma.product.create({ data: { canonicalName: 'Chips', category: 'SNACK', unit: 'PIECE' } }),
  ])

  console.log('✅ Products created')

  // 4. Create Offers
  const now = new Date()
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

  await Promise.all([
    // Lidl Berlin offers
    prisma.offer.create({
      data: {
        storeId: stores[0].id,
        productId: products[0].id, // Banana
        cityId: berlin.id,
        price: 1.29,
        oldPrice: 1.69,
        validFrom: now,
        validTo: nextWeek,
        source: 'MANUAL',
      },
    }),
    prisma.offer.create({
      data: {
        storeId: stores[0].id,
        productId: products[3].id, // Milk
        cityId: berlin.id,
        price: 0.89,
        oldPrice: 1.09,
        validFrom: now,
        validTo: nextWeek,
        source: 'MANUAL',
      },
    }),
    // Kaufland Berlin offers
    prisma.offer.create({
      data: {
        storeId: stores[1].id,
        productId: products[6].id, // Chicken
        cityId: berlin.id,
        price: 5.99,
        oldPrice: 7.99,
        validFrom: now,
        validTo: nextWeek,
        source: 'MANUAL',
      },
    }),
    prisma.offer.create({
      data: {
        storeId: stores[1].id,
        productId: products[10].id, // Chocolate
        cityId: berlin.id,
        price: 0.79,
        oldPrice: 1.19,
        validFrom: now,
        validTo: nextWeek,
        source: 'MANUAL',
      },
    }),
    // Penny Berlin offers
    prisma.offer.create({
      data: {
        storeId: stores[2].id,
        productId: products[4].id, // Butter
        cityId: berlin.id,
        price: 1.49,
        oldPrice: 1.89,
        validFrom: now,
        validTo: nextWeek,
        source: 'MANUAL',
      },
    }),
  ])

  console.log('✅ Offers created')

  // 5. Create Admin User
  const adminPassword = await hash('admin123', 12)
  await prisma.adminUser.upsert({
    where: { email: 'admin@solarcard.de' },
    update: {},
    create: {
      email: 'admin@solarcard.de',
      passwordHash: adminPassword,
      role: 'ADMIN',
    },
  })

  console.log('✅ Admin user created (admin@solarcard.de / admin123)')

  // 6. Create Test User
  const userPassword = await hash('test1234', 12)
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      passwordHash: userPassword,
      cityId: berlin.id,
    },
  })

  // Create SolarCard for test user
  await prisma.solarCard.upsert({
    where: { userId: testUser.id },
    update: {},
    create: {
      userId: testUser.id,
      qrToken: 'test-qr-token-12345',
    },
  })

  console.log('✅ Test user created (test@example.com / test1234)')

  console.log('🌱 Seeding completed!')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
