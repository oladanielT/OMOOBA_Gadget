import prisma from '../database/prisma'

export class OrderService {
  static async createOrder(customerId: string, data: any) {
    const { items, deliveryAddress } = data
    
    // In a real application, you'd calculate this based on database prices 
    // to prevent tampering, but we'll use the request data for simplicity here.
    let subtotal = 0
    
    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } })
      if (!product) throw new Error(`Product ${item.productId} not found`)
      
      subtotal += Number(product.price) * item.quantity
    }
    
    const deliveryFee = 2500 // Flat rate for example
    const tax = subtotal * 0.075 // 7.5% VAT
    const total = subtotal + deliveryFee + tax
    
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}`

    // Transaction to ensure atomicity
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          customerId,
          subtotal,
          deliveryFee,
          tax,
          total,
          deliveryAddress,
          items: {
            create: items.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subtotal: item.unitPrice * item.quantity
            }))
          }
        },
        include: { items: true }
      })

      // Update inventory (simplified)
      for (const item of items) {
        await tx.inventory.update({
          where: { productId: item.productId },
          data: { quantity: { decrement: item.quantity } }
        })
      }

      return newOrder
    })

    return order
  }

  static async getOrderHistory(customerId: string) {
    return prisma.order.findMany({
      where: { customerId },
      include: {
        items: {
          include: { product: { select: { name: true, images: true } } }
        },
        payments: true
      },
      orderBy: { createdAt: 'desc' }
    })
  }

  static async getOrderById(orderId: string, customerId: string) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, customerId },
      include: {
        items: {
          include: { product: true }
        },
        payments: true
      }
    })

    if (!order) throw new Error('Order not found')
    
    return order
  }
}
