import prisma from '../database/prisma'

export class UserService {
  static async getDashboardData(userId: string) {
    const [ordersCount, repairsCount, wishlistCount, recentOrders] = await Promise.all([
      prisma.order.count({ where: { customerId: userId } }),
      prisma.repairRequest.count({ where: { customerId: userId, status: { not: 'COMPLETED' } } }),
      prisma.wishlist.findUnique({ where: { customerId: userId }, include: { _count: { select: { items: true } } } }).then(w => w?._count.items || 0),
      prisma.order.findMany({ 
        where: { customerId: userId }, 
        orderBy: { createdAt: 'desc' }, 
        take: 5,
        include: { items: { include: { product: true } } }
      })
    ])

    return {
      ordersCount,
      repairsCount,
      wishlistCount,
      recentActivity: recentOrders.map((order: any) => ({
        id: order.id,
        type: 'ORDER',
        title: `Order ${order.orderNumber}`,
        date: order.createdAt,
        status: order.orderStatus,
        total: Number(order.total)
      }))
    }
  }

  static async getOrders(userId: string) {
    return prisma.order.findMany({
      where: { customerId: userId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: { include: { product: true } },
        payments: true
      }
    })
  }

  static async getWishlist(userId: string) {
    return prisma.wishlistItem.findMany({
      where: { wishlist: { customerId: userId } },
      include: { product: { include: { images: true, brand: true, category: true } } }
    })
  }

  static async addWishlistItem(userId: string, productId: string) {
    const wishlist = await prisma.wishlist.upsert({
      where: { customerId: userId },
      update: {},
      create: { customerId: userId }
    })

    return prisma.wishlistItem.upsert({
      where: {
        wishlistId_productId: {
          wishlistId: wishlist.id,
          productId
        }
      },
      update: {},
      create: {
        wishlistId: wishlist.id,
        productId
      },
      include: { product: { include: { images: true, brand: true, category: true } } }
    })
  }

  static async removeWishlistItem(userId: string, productId: string) {
    const wishlist = await prisma.wishlist.findUnique({ where: { customerId: userId } })
    if (!wishlist) return

    await prisma.wishlistItem.deleteMany({
      where: {
        wishlistId: wishlist.id,
        productId
      }
    })
  }

  static async getRepairs(userId: string) {
    return prisma.repairRequest.findMany({
      where: { customerId: userId },
      include: { images: true },
      orderBy: { createdAt: 'desc' }
    })
  }

  static async createRepair(userId: string, data: any) {
    const ticketNumber = `REP-${Date.now().toString().slice(-8)}`

    return prisma.repairRequest.create({
      data: {
        ticketNumber,
        customerId: userId,
        deviceBrand: data.deviceBrand,
        deviceModel: data.deviceModel,
        problemDescription: data.problemDescription,
        preferredDate: data.preferredDate ? new Date(data.preferredDate) : undefined,
        preferredTime: data.preferredTime
      },
      include: { images: true }
    })
  }

  static async getTradeIns(userId: string) {
    return prisma.tradeInRequest.findMany({
      where: { customerId: userId },
      include: { images: true },
      orderBy: { submittedAt: 'desc' }
    })
  }

  static async createTradeIn(userId: string, data: any) {
    return prisma.tradeInRequest.create({
      data: {
        customerId: userId,
        deviceName: data.deviceName,
        condition: data.condition
      },
      include: { images: true }
    })
  }
}
