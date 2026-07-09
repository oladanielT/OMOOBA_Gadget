import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding reviews...')
  
  const customer = await prisma.user.upsert({
    where: { email: 'mockuser@omooba.com' },
    update: {},
    create: {
      email: 'mockuser@omooba.com',
      passwordHash: 'dummy',
      firstName: 'John',
      lastName: 'Doe',
      role: 'CUSTOMER'
    }
  })

  const products = await prisma.product.findMany()

  for (const product of products) {
    const existingReview = await prisma.productReview.findFirst({
      where: { productId: product.id }
    })
    
    if (!existingReview) {
      await prisma.productReview.create({
        data: {
          productId: product.id,
          customerId: customer.id,
          rating: Math.floor(Math.random() * 2) + 4, // 4 or 5
          title: 'Great product!',
          comment: 'Really enjoyed using this product. The quality is exceptional.'
        }
      })
      console.log(`Added review for product: ${product.name}`)
    }
  }

  console.log('Reviews seeded successfully.')
}

main()
  .catch(e => {
    console.error(e)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
