import prisma from '../database/prisma'

export class ProductService {
  static async getAllCategories() {
    return prisma.category.findMany()
  }

  static async getAllBrands() {
    return prisma.brand.findMany()
  }

  static async getAllProducts(query: any) {
    const { page = 1, limit = 10, category, brand, search } = query
    
    const skip = (Number(page) - 1) * Number(limit)
    const take = Number(limit)

    const where: any = {
      status: 'ACTIVE'
    }

    if (category) {
      where.category = { slug: category }
    }

    if (brand) {
      where.brand = { slug: brand }
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take,
        include: {
          brand: true,
          category: true,
          images: true,
          reviews: true
        }
      }),
      prisma.product.count({ where })
    ])

    return {
      products,
      meta: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    }
  }

  static async getProductBySlug(slug: string) {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        brand: true,
        category: true,
        images: true,
        inventory: true,
        reviews: true
      }
    })

    if (!product) {
      throw new Error('Product not found')
    }

    return product
  }

  static async getProductById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        brand: true,
        category: true,
        images: true,
        inventory: true,
        reviews: true
      }
    })

    if (!product) {
      throw new Error('Product not found')
    }

    return product
  }

  static async createProduct(data: any) {
    return prisma.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        price: data.price,
        compareAtPrice: data.compareAtPrice,
        sku: data.sku,
        barcode: data.barcode,
        status: data.status,
        ...(data.categoryId && { category: { connect: { id: data.categoryId } } }),
        ...(data.brandId && { brand: { connect: { id: data.brandId } } }),
      }
    })
  }

  static async updateProduct(id: string, data: any) {
    return prisma.product.update({
      where: { id },
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        price: data.price,
        compareAtPrice: data.compareAtPrice,
        sku: data.sku,
        barcode: data.barcode,
        status: data.status,
        ...(data.categoryId && { categoryId: data.categoryId }),
        ...(data.brandId && { brandId: data.brandId }),
      }
    })
  }

  static async deleteProduct(id: string) {
    return prisma.product.delete({
      where: { id }
    })
  }

  static async getProductReviews(productId: string) {
    return prisma.productReview.findMany({
      where: { productId },
      include: { customer: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' }
    })
  }

  static async submitReview(productId: string, customerId: string, data: any) {
    return prisma.productReview.create({
      data: {
        productId,
        customerId,
        rating: data.rating,
        comment: data.comment,
        title: data.title
      }
    })
  }
}
