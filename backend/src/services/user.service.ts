import prisma from '../database/prisma'

export class UserService {
  static async getProfile(userId: string) {
    const profile = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        avatar: true,
        role: true,
        status: true,
        emailVerified: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!profile) {
      throw new Error('User profile not found')
    }

    return profile
  }

  static async updateProfile(userId: string, data: any) {
    const current = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        phone: true,
        avatar: true,
      },
    })

    if (!current) {
      throw new Error('User profile not found')
    }

    const firstName = String(data.firstName ?? current.firstName).trim()
    const lastName = String(data.lastName ?? current.lastName).trim()
    const phoneValue = data.phone === '' || data.phone == null ? null : String(data.phone).trim()
    const avatarValue = data.avatar === '' || data.avatar == null ? null : String(data.avatar).trim()

    if (firstName.length < 2) {
      throw new Error('First name is required')
    }

    if (lastName.length < 2) {
      throw new Error('Last name is required')
    }

    return prisma.user.update({
      where: { id: userId },
      data: {
        firstName,
        lastName,
        phone: phoneValue,
        avatar: avatarValue,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        avatar: true,
        role: true,
        status: true,
        emailVerified: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
      },
    })
  }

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

  static async createRepair(userId: string, data: any, imageUrls: string[] = []) {
    const ticketNumber = `REP-${Date.now().toString().slice(-8)}`

    return prisma.repairRequest.create({
      data: {
        ticketNumber,
        customerId: userId,
        deviceBrand: data.deviceBrand,
        deviceModel: data.deviceModel,
        deviceType: data.deviceType,
        issueCategory: data.issueCategory,
        serviceMode: data.serviceMode,
        estimatedPriceMin: data.estimatedPriceMin ? Number(data.estimatedPriceMin) : undefined,
        estimatedPriceMax: data.estimatedPriceMax ? Number(data.estimatedPriceMax) : undefined,
        problemDescription: data.problemDescription,
        preferredDate: data.preferredDate ? new Date(data.preferredDate) : undefined,
        preferredTime: data.preferredTime,
        images: imageUrls.length > 0 ? {
          create: imageUrls.map((imageUrl) => ({ imageUrl }))
        } : undefined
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

  static async getAddresses(userId: string) {
    return prisma.address.findMany({
      where: { userId },
      orderBy: { isDefault: 'desc' }
    })
  }

  static async createAddress(userId: string, data: any) {
    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false }
      })
    }

    const count = await prisma.address.count({ where: { userId } })
    
    return prisma.address.create({
      data: {
        userId,
        streetAddress: data.streetAddress,
        city: data.city,
        state: data.state,
        country: data.country || 'Nigeria',
        postalCode: data.postalCode,
        isDefault: data.isDefault || count === 0
      }
    })
  }

  static async updateAddress(userId: string, addressId: string, data: any) {
    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false }
      })
    }

    return prisma.address.update({
      where: { id: addressId, userId },
      data: {
        streetAddress: data.streetAddress,
        city: data.city,
        state: data.state,
        country: data.country,
        postalCode: data.postalCode,
        isDefault: data.isDefault
      }
    })
  }

  static async deleteAddress(userId: string, addressId: string) {
    return prisma.address.delete({
      where: { id: addressId, userId }
    })
  }

  static async setDefaultAddress(userId: string, addressId: string) {
    await prisma.address.updateMany({
      where: { userId },
      data: { isDefault: false }
    })

    return prisma.address.update({
      where: { id: addressId, userId },
      data: { isDefault: true }
    })
  }
}
