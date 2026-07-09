import { Request, Response } from 'express'
import prisma from '../database/prisma'

export const getDashboardKPIs = async (req: Request, res: Response) => {
  try {
    // Get total revenue
    const orders = await prisma.order.findMany({
      where: { paymentStatus: 'PAID' }
    })
    const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total), 0)
    
    // Today's orders
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayOrdersCount = await prisma.order.count({
      where: { createdAt: { gte: today } }
    })

    // Active customers
    const activeCustomers = await prisma.user.count({
      where: { role: 'CUSTOMER', status: 'ACTIVE' }
    })

    // Pending repairs
    const pendingRepairs = await prisma.repairRequest.count({
      where: { status: 'SUBMITTED' }
    })

    // Low stock products
    const lowStock = await prisma.inventory.findMany({
      where: { quantity: { lte: 5 } }, // Simplified condition
      include: { product: true },
      take: 5
    })

    // Recent orders
    const recentOrders = await prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { customer: true }
    })

    res.json({
      kpis: [
        { title: "Total Revenue", value: totalRevenue, change: "+0%", trend: "up" },
        { title: "Orders Today", value: todayOrdersCount, change: "+0%", trend: "up" },
        { title: "Active Customers", value: activeCustomers, change: "+0%", trend: "up" },
        { title: "Pending Repairs", value: pendingRepairs, change: "+0%", trend: "up" },
      ],
      lowStock: lowStock.map(inv => ({
        id: inv.id,
        name: inv.product.name,
        sku: inv.product.sku,
        quantity: inv.quantity,
        min: inv.minimumStock
      })),
      recentOrders: recentOrders.map(o => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerEmail: o.customer.email,
        total: Number(o.total)
      }))
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Failed to fetch dashboard data' })
  }
}

export const getCustomers = async (req: Request, res: Response) => {
  try {
    const customers = await prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      include: {
        orders: true,
      },
      orderBy: { createdAt: 'desc' }
    })

    const formatted = customers.map(c => ({
      id: c.id,
      name: `${c.firstName} ${c.lastName}`,
      email: c.email,
      phone: c.phone || 'N/A',
      orders: c.orders.length,
      spent: c.orders.reduce((sum, o) => sum + Number(o.total), 0),
      status: c.status,
      tags: [] // Tags to be implemented later
    }))

    res.json(formatted)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Failed to fetch customers' })
  }
}

export const getOrders = async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      include: { customer: true },
      orderBy: { createdAt: 'desc' }
    })
    res.json({ data: orders })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' })
  }
}

export const getOrderById = async (req: Request, res: Response) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: String(req.params.id) },
      include: { 
        customer: true,
        items: {
          include: { product: true }
        }
      }
    })
    if (!order) return res.status(404).json({ error: 'Order not found' })
    res.json({ data: order })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch order details' })
  }
}

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { status, paymentStatus } = req.body
    const order = await prisma.order.update({
      where: { id: String(req.params.id) },
      data: { 
        orderStatus: status,
        ...(paymentStatus && { paymentStatus })
      }
    })
    res.json({ data: order })
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status' })
  }
}

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' }
    })
    res.json({ data: categories })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' })
  }
}

export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name, slug, status } = req.body
    const category = await prisma.category.create({ data: { name, slug, status } })
    res.json(category)
  } catch (error) {
    res.status(500).json({ error: 'Failed to create category' })
  }
}

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const { name, slug, status } = req.body
    const category = await prisma.category.update({
      where: { id: String(req.params.id) },
      data: { name, slug, status }
    })
    res.json(category)
  } catch (error) {
    res.status(500).json({ error: 'Failed to update category' })
  }
}

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    await prisma.category.delete({ where: { id: String(req.params.id) } })
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete category' })
  }
}

export const getBrands = async (req: Request, res: Response) => {
  try {
    const brands = await prisma.brand.findMany({
      orderBy: { name: 'asc' }
    })
    res.json({ data: brands })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch brands' })
  }
}

export const createBrand = async (req: Request, res: Response) => {
  try {
    const { name, slug, status } = req.body
    const brand = await prisma.brand.create({ data: { name, slug, status } })
    res.json(brand)
  } catch (error) {
    res.status(500).json({ error: 'Failed to create brand' })
  }
}

export const updateBrand = async (req: Request, res: Response) => {
  try {
    const { name, slug, status } = req.body
    const brand = await prisma.brand.update({
      where: { id: String(req.params.id) },
      data: { name, slug, status }
    })
    res.json(brand)
  } catch (error) {
    res.status(500).json({ error: 'Failed to update brand' })
  }
}

export const deleteBrand = async (req: Request, res: Response) => {
  try {
    await prisma.brand.delete({ where: { id: String(req.params.id) } })
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete brand' })
  }
}

export const getBanners = async (req: Request, res: Response) => {
  try {
    const banners = await prisma.banner.findMany({
      orderBy: { createdAt: 'desc' }
    })
    res.json({ data: banners })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch banners' })
  }
}

export const createBanner = async (req: Request, res: Response) => {
  try {
    const { title, subtitle, imageUrl, ctaText, ctaLink, priority, status } = req.body
    const banner = await prisma.banner.create({ 
      data: { title, subtitle, imageUrl, ctaText, ctaLink, priority, status } 
    })
    res.json(banner)
  } catch (error) {
    res.status(500).json({ error: 'Failed to create banner' })
  }
}

export const updateBanner = async (req: Request, res: Response) => {
  try {
    const { title, subtitle, imageUrl, ctaText, ctaLink, priority, status } = req.body
    const banner = await prisma.banner.update({
      where: { id: String(req.params.id) },
      data: { title, subtitle, imageUrl, ctaText, ctaLink, priority, status }
    })
    res.json(banner)
  } catch (error) {
    res.status(500).json({ error: 'Failed to update banner' })
  }
}

export const deleteBanner = async (req: Request, res: Response) => {
  try {
    await prisma.banner.delete({ where: { id: String(req.params.id) } })
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete banner' })
  }
}

export const getCoupons = async (req: Request, res: Response) => {
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' }
    })
    res.json({ data: coupons })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch coupons' })
  }
}

export const createCoupon = async (req: Request, res: Response) => {
  try {
    const { code, discountType, discountValue, minOrderValue, maxUsage, validFrom, validTo } = req.body
    const coupon = await prisma.coupon.create({
      data: { 
        code: code.toUpperCase(), 
        discountType, 
        discountValue, 
        minOrderValue, 
        maxUsage, 
        validFrom: new Date(validFrom), 
        validTo: new Date(validTo) 
      }
    })
    res.json({ data: coupon })
  } catch (error) {
    res.status(500).json({ error: 'Failed to create coupon' })
  }
}

export const deleteCoupon = async (req: Request, res: Response) => {
  try {
    await prisma.coupon.delete({ where: { id: String(req.params.id) } })
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete coupon' })
  }
}

export const getReviews = async (req: Request, res: Response) => {
  try {
    const reviews = await prisma.review.findMany({
      include: { 
        product: { select: { name: true, sku: true } },
        user: { select: { firstName: true, lastName: true, email: true } }
      },
      orderBy: { createdAt: 'desc' }
    })
    res.json({ data: reviews })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reviews' })
  }
}

export const updateReviewStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body
    const review = await prisma.review.update({
      where: { id: String(req.params.id) },
      data: { status }
    })
    res.json({ data: review })
  } catch (error) {
    res.status(500).json({ error: 'Failed to update review status' })
  }
}

export const deleteReview = async (req: Request, res: Response) => {
  try {
    await prisma.review.delete({ where: { id: String(req.params.id) } })
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete review' })
  }
}

export const getMedia = async (req: Request, res: Response) => {
  try {
    const media = await prisma.mediaAsset.findMany({
      orderBy: { createdAt: 'desc' }
    })
    res.json({ data: media })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch media' })
  }
}

export const uploadMedia = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' })
    }

    const { filename, mimetype, size } = req.file
    const url = `/uploads/${filename}`

    const media = await prisma.mediaAsset.create({
      data: { filename, url, mimetype, size }
    })

    res.json({ data: media })
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload media' })
  }
}

export const deleteMedia = async (req: Request, res: Response) => {
  try {
    await prisma.mediaAsset.delete({ where: { id: String(req.params.id) } })
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete media' })
  }
}

export const getRepairs = async (req: Request, res: Response) => {
  try {
    const repairs = await prisma.repairRequest.findMany({
      include: { customer: { select: { firstName: true, lastName: true, email: true, phone: true } } },
      orderBy: { createdAt: 'desc' }
    })
    res.json({ data: repairs })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch repairs' })
  }
}

export const updateRepair = async (req: Request, res: Response) => {
  try {
    const { status, estimatedCost, assignedTechnician } = req.body
    const repair = await prisma.repairRequest.update({
      where: { id: String(req.params.id) },
      data: { status, estimatedCost, assignedTechnician }
    })
    res.json({ data: repair })
  } catch (error) {
    res.status(500).json({ error: 'Failed to update repair' })
  }
}

export const getTradeIns = async (req: Request, res: Response) => {
  try {
    const tradeIns = await prisma.tradeInRequest.findMany({
      include: { customer: { select: { firstName: true, lastName: true, email: true, phone: true } } },
      orderBy: { submittedAt: 'desc' }
    })
    res.json({ data: tradeIns })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch trade-ins' })
  }
}

export const updateTradeIn = async (req: Request, res: Response) => {
  try {
    const { status, estimatedValue } = req.body
    const tradeIn = await prisma.tradeInRequest.update({
      where: { id: String(req.params.id) },
      data: { status, estimatedValue }
    })
    res.json({ data: tradeIn })
  } catch (error) {
    res.status(500).json({ error: 'Failed to update trade-in' })
  }
}

export const getAnalytics = async (req: Request, res: Response) => {
  try {
    const totalOrders = await prisma.order.count()
    const totalCustomers = await prisma.user.count({ where: { role: 'CUSTOMER' } })
    
    const orders = await prisma.order.findMany({
      select: { total: true, createdAt: true, paymentStatus: true }
    })

    const totalRevenue = orders
      .filter(o => o.paymentStatus === 'PAID')
      .reduce((sum, order) => sum + Number(order.total), 0)

    const monthlyData: Record<string, number> = {}
    orders.forEach(order => {
      if (order.paymentStatus === 'PAID') {
        const month = order.createdAt.toLocaleString('default', { month: 'short' })
        monthlyData[month] = (monthlyData[month] || 0) + Number(order.total)
      }
    })
    const revenueByMonth = Object.keys(monthlyData).map(month => ({
      name: month,
      total: monthlyData[month]
    }))

    res.json({
      data: { totalOrders, totalCustomers, totalRevenue, revenueByMonth }
    })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch analytics' })
  }
}

export const getInventory = async (req: Request, res: Response) => {
  try {
    const inventory = await prisma.inventory.findMany({
      include: { product: { select: { name: true, sku: true } } }
    })
    res.json({ data: inventory })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch inventory' })
  }
}

export const updateInventory = async (req: Request, res: Response) => {
  try {
    const { updates } = req.body
    if (!Array.isArray(updates)) return res.status(400).json({ error: 'updates must be an array' })

    const transaction = updates.map(update => prisma.inventory.update({
      where: { id: update.id },
      data: { quantity: Number(update.quantity), warehouseLocation: update.warehouseLocation }
    }))
    
    await prisma.$transaction(transaction)
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: 'Failed to update inventory' })
  }
}

export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' }
    })
    // Remove password hashes
    const sanitizedUsers = users.map(user => {
      const { passwordHash, ...safeUser } = user
      return safeUser
    })
    res.json({ data: sanitizedUsers })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' })
  }
}

export const updateUserRole = async (req: Request, res: Response) => {
  try {
    const { role } = req.body
    const user = await prisma.user.update({
      where: { id: String(req.params.id) },
      data: { role }
    })
    res.json({ success: true, role: user.role })
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user role' })
  }
}

export const updateUserStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body
    const user = await prisma.user.update({
      where: { id: String(req.params.id) },
      data: { status }
    })
    res.json({ success: true, status: user.status })
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user status' })
  }
}

export const deleteUser = async (req: Request, res: Response) => {
  try {
    await prisma.user.delete({ where: { id: String(req.params.id) } })
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' })
  }
}
