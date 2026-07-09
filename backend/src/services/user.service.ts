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
      include: { product: true }
    })
  }
}
