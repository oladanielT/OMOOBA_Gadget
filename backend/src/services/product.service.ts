import prisma from '../database/prisma'

export class ProductService {
  static async getAllCategories() {
    return prisma.category.findMany()
  }

  static async getAllBrands() {
    return prisma.brand.findMany()
  }

  static async getAllProducts(query: any) {
    const { 
      page = 1, 
      limit = 50, 
      category, 
      brand, 
      search, 
      studentDeal,
      minPrice,
      maxPrice,
      sku,
      condition,
      storage
    } = query
    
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

    if (studentDeal === 'true' || studentDeal === true) {
      where.studentDeal = true
    }

    if (minPrice || maxPrice) {
      where.price = {}
      if (minPrice) where.price.gte = Number(minPrice)
      if (maxPrice) where.price.lte = Number(maxPrice)
    }

    if (sku) {
      where.sku = { contains: sku, mode: 'insensitive' }
    }

    if (condition) {
      where.condition = { equals: condition, mode: 'insensitive' }
    }

    if (storage) {
      where.storage = { contains: storage, mode: 'insensitive' }
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { processor: { contains: search, mode: 'insensitive' } },
        { ram: { contains: search, mode: 'insensitive' } },
        { display: { contains: search, mode: 'insensitive' } },
        { camera: { contains: search, mode: 'insensitive' } },
        { brand: { name: { contains: search, mode: 'insensitive' } } },
        { category: { name: { contains: search, mode: 'insensitive' } } },
        { sku: { contains: search, mode: 'insensitive' } },
        { storage: { contains: search, mode: 'insensitive' } }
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
    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description || '',
        price: Number(data.price),
        costPrice: data.compareAtPrice ? Number(data.compareAtPrice) : data.costPrice ? Number(data.costPrice) : undefined,
        discountPrice: data.discountPrice ? Number(data.discountPrice) : undefined,
        sku: data.sku,
        status: data.status || 'ACTIVE',
        condition: data.condition || 'NEW',
        warranty: data.warranty,
        conditionGrade: data.conditionGrade,
        processor: data.processor,
        ram: data.ram,
        storage: data.storage,
        display: data.display,
        camera: data.camera,
        battery: data.battery,
        includedAccessories: data.includedAccessories,
        colors: data.colors,
        featured: Boolean(data.featured),
        newArrival: Boolean(data.newArrival),
        studentDeal: Boolean(data.studentDeal),
        flashSale: Boolean(data.flashSale),
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        category: { connect: { id: data.categoryId } },
        brand: { connect: { id: data.brandId } },
        inventory: {
          create: {
            quantity: Number(data.quantity || 0),
            minimumStock: Number(data.minimumStock || 5),
            warehouseLocation: data.warehouseLocation || 'Main Store'
          }
        },
        images: data.imageUrl ? {
          create: [{ imageUrl: data.imageUrl, thumbnail: true, displayOrder: 1, altText: data.name }]
        } : undefined
      },
      include: { brand: true, category: true, images: true, inventory: true }
    })

    return product
  }

  static async updateProduct(id: string, data: any) {
    return prisma.product.update({
      where: { id },
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        price: data.price !== undefined ? Number(data.price) : undefined,
        costPrice: data.compareAtPrice ? Number(data.compareAtPrice) : data.costPrice ? Number(data.costPrice) : undefined,
        discountPrice: data.discountPrice ? Number(data.discountPrice) : undefined,
        sku: data.sku,
        status: data.status,
        condition: data.condition,
        warranty: data.warranty,
        conditionGrade: data.conditionGrade,
        processor: data.processor,
        ram: data.ram,
        storage: data.storage,
        display: data.display,
        camera: data.camera,
        battery: data.battery,
        includedAccessories: data.includedAccessories,
        colors: data.colors,
        featured: data.featured,
        newArrival: data.newArrival,
        studentDeal: data.studentDeal,
        flashSale: data.flashSale,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        ...(data.categoryId && { categoryId: data.categoryId }),
        ...(data.brandId && { brandId: data.brandId }),
        ...(data.quantity !== undefined || data.minimumStock !== undefined || data.warehouseLocation !== undefined
          ? {
              inventory: {
                upsert: {
                  create: {
                    quantity: Number(data.quantity || 0),
                    minimumStock: Number(data.minimumStock || 5),
                    warehouseLocation: data.warehouseLocation
                  },
                  update: {
                    quantity: data.quantity !== undefined ? Number(data.quantity) : undefined,
                    minimumStock: data.minimumStock !== undefined ? Number(data.minimumStock) : undefined,
                    warehouseLocation: data.warehouseLocation
                  }
                }
              }
            }
          : {})
      },
      include: { brand: true, category: true, images: true, inventory: true }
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

  static async subscribeBackInStock(productId: string, email: string) {
    return prisma.backInStockAlert.upsert({
      where: {
        productId_email: {
          productId,
          email
        }
      },
      update: {
        status: 'PENDING',
        notifiedAt: null
      },
      create: {
        productId,
        email,
        status: 'PENDING'
      }
    })
  }
}
