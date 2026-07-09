import prisma from '../database/prisma'

export class CartService {
  static async getCart(customerId: string) {
    let cart = await prisma.cart.findUnique({
      where: { customerId },
      include: { items: { include: { product: true } } }
    })

    if (!cart) {
      cart = await prisma.cart.create({
        data: { customerId },
        include: { items: { include: { product: true } } }
      })
    }

    return cart
  }

  static async syncCart(customerId: string, items: Array<{ productId: string, quantity: number }>) {
    let cart = await prisma.cart.findUnique({
      where: { customerId }
    })

    if (!cart) {
      cart = await prisma.cart.create({
        data: { customerId }
      })
    }

    // Clear existing items
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id }
    })

    // Add new items
    if (items && items.length > 0) {
      await prisma.cartItem.createMany({
        data: items.map(item => ({
          cartId: cart!.id,
          productId: item.productId,
          quantity: item.quantity
        }))
      })
    }

    return await prisma.cart.findUnique({
      where: { id: cart.id },
      include: { items: { include: { product: true } } }
    })
  }
}
