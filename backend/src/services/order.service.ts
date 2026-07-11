import prisma from '../database/prisma'

export class OrderService {
  static async createOrder(customerId: string, data: any) {
    const { items, deliveryAddress, deliveryMethod = 'HOME_DELIVERY', paymentMethod = 'PAYSTACK' } = data

    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('Order must contain at least one item')
    }

    let subtotal = 0
    const pricedItems: Array<{
      productId: string
      quantity: number
      unitPrice: number
      subtotal: number
    }> = []
    
    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { inventory: true }
      })
      if (!product) throw new Error(`Product ${item.productId} not found`)
      if (product.status !== 'ACTIVE') throw new Error(`${product.name} is not available`)
      if (product.inventory && product.inventory.quantity < item.quantity) {
        throw new Error(`${product.name} has only ${product.inventory.quantity} item(s) in stock`)
      }

      const unitPrice = Number(product.discountPrice || product.price)
      const quantity = Number(item.quantity)
      subtotal += unitPrice * quantity
      pricedItems.push({
        productId: item.productId,
        quantity,
        unitPrice,
        subtotal: unitPrice * quantity
      })
    }
    
    const configuredDeliveryMethod = await prisma.deliveryMethod.findFirst({
      where: {
        code: deliveryMethod,
        status: 'ACTIVE',
      },
    })

    if (!configuredDeliveryMethod) {
      throw new Error('The selected delivery method is no longer available')
    }

    const deliveryFee = Number(configuredDeliveryMethod.fee)

    const configuredPaymentMethod = await prisma.paymentMethod.findFirst({
      where: {
        code: paymentMethod,
        status: 'ACTIVE',
      },
    })

    if (!configuredPaymentMethod) {
      throw new Error('The selected payment method is no longer available')
    }

    if (paymentMethod === 'PAY_ON_PICKUP' && deliveryMethod !== 'STORE_PICKUP') {
      throw new Error('Pay on pickup is only available with Store Pickup')
    }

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
          deliveryMethod,
          paymentMethod,
          items: {
            create: pricedItems.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subtotal: item.unitPrice * item.quantity
            }))
          }
        },
        include: { items: true }
      })

      await tx.payment.create({
        data: {
          orderId: newOrder.id,
          customerId,
          reference: orderNumber,
          provider: configuredPaymentMethod.provider,
          amount: total,
          status: 'PENDING'
        }
      })

      // Update inventory (simplified)
      for (const item of pricedItems) {
        await tx.inventory.update({
          where: { productId: item.productId },
          data: { quantity: { decrement: item.quantity } }
        })
      }

      return newOrder
    })

    return order
  }

  static async verifyPayment(customerId: string, reference: string) {
    const order = await prisma.order.findFirst({
      where: { orderNumber: reference, customerId },
      include: { payments: true }
    })

    if (!order) throw new Error('Order not found')
    if (order.paymentMethod !== 'PAYSTACK') {
      throw new Error('This order does not use Paystack payment verification')
    }

    let verified = false
    const secretKey = process.env.PAYSTACK_SECRET_KEY

    if (secretKey) {
      const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
        headers: { Authorization: `Bearer ${secretKey}` }
      })
      const payload: any = await response.json()
      verified = Boolean(payload.status && payload.data?.status === 'success')
    } else {
      // Development fallback so local/Supabase wiring can be tested without a live Paystack key.
      verified = true
    }

    if (!verified) throw new Error('Payment could not be verified')

    return prisma.$transaction(async (tx) => {
      const paidOrder = await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: 'PAID',
          orderStatus: 'PROCESSING'
        }
      })

      await tx.payment.updateMany({
        where: { orderId: order.id, reference },
        data: {
          status: 'SUCCESS',
          verified: true,
          paidAt: new Date()
        }
      })

      await tx.cartItem.deleteMany({
        where: { cart: { customerId } }
      })

      return paidOrder
    })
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
