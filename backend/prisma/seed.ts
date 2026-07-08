import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const CATEGORIES = [
  { slug: 'phones', name: 'Smartphones', description: 'Flagship & mid-range devices' },
  { slug: 'laptops', name: 'Laptops', description: 'Ultrabooks & workstations' },
  { slug: 'tablets', name: 'Tablets', description: 'Work and play on the go' },
  { slug: 'audio', name: 'Audio', description: 'Headphones & earbuds' },
  { slug: 'wearables', name: 'Wearables', description: 'Smartwatches & bands' },
]

const BRANDS = [
  { name: 'Apple', slug: 'apple' },
  { name: 'Samsung', slug: 'samsung' },
  { name: 'Google', slug: 'google' },
  { name: 'Sony', slug: 'sony' },
  { name: 'Dell', slug: 'dell' },
  { name: 'Microsoft', slug: 'microsoft' },
]

const products = [
  {
    slug: 'omoba-titanium-pro-max',
    sku: 'OM-IP15PM',
    name: 'iPhone 15 Pro Max',
    brandSlug: 'apple',
    categorySlug: 'phones',
    price: 1650000,
    compareAt: 1799000,
    image: '/products/iphone-pro.png',
    condition: 'NEW',
    description: 'The most powerful iPhone yet, forged in aerospace-grade titanium. A17 Pro delivers console-level gaming and pro-grade computational photography, all wrapped in the lightest Pro Max ever.',
    inStock: true,
  },
  {
    slug: 'galaxy-ultra-obsidian',
    sku: 'SA-S24U',
    name: 'Galaxy S24 Ultra',
    brandSlug: 'samsung',
    categorySlug: 'phones',
    price: 1480000,
    compareAt: 1620000,
    image: '/products/android-phone.png',
    condition: 'NEW',
    description: 'A titan of productivity and creativity. The Galaxy S24 Ultra pairs a stunning flat display with the integrated S Pen and a suite of Galaxy AI tools that transform how you search, write and create.',
    inStock: true,
  },
  {
    slug: 'pixel-pro-porcelain',
    sku: 'GO-P8P',
    name: 'Pixel 8 Pro',
    brandSlug: 'google',
    categorySlug: 'phones',
    price: 1120000,
    compareAt: null,
    image: '/products/iphone-pro.png',
    condition: 'NEW',
    description: 'The smartest Pixel ever. Tensor G3 brings helpful AI to every corner of the phone, from Best Take group photos to on-device call screening, backed by an unheard-of seven years of updates.',
    inStock: true,
  },
  {
    slug: 'macbook-pro-16-space',
    sku: 'AP-MBP16',
    name: 'MacBook Pro 16"',
    brandSlug: 'apple',
    categorySlug: 'laptops',
    price: 3250000,
    compareAt: 3499000,
    image: '/products/laptop-pro.png',
    condition: 'NEW',
    description: 'A mobile powerhouse for creators and engineers. The M3 Pro chip tears through renders, compiles and multi-track sessions while the Liquid Retina XDR display renders every detail in reference-grade colour.',
    inStock: true,
  },
  {
    slug: 'xps-15-platinum',
    sku: 'DE-XPS15',
    name: 'Dell XPS 15',
    brandSlug: 'dell',
    categorySlug: 'laptops',
    price: 1980000,
    compareAt: null,
    image: '/products/laptop-pro.png',
    condition: 'NEW',
    description: 'A stunning InfinityEdge OLED display in a whisper-thin aluminium body. The XPS 15 balances portability with real GPU muscle for design, code and light rendering on the move.',
    inStock: true,
  },
  {
    slug: 'surface-laptop-studio',
    sku: 'MI-SLS2',
    name: 'Surface Laptop Studio 2',
    brandSlug: 'microsoft',
    categorySlug: 'laptops',
    price: 2450000,
    compareAt: null,
    image: '/products/laptop-pro.png',
    condition: 'UK_USED',
    description: 'A shape-shifting creative studio. Pull the display forward to sketch, present or stream. Certified pre-owned and fully inspected across 40+ points with a 12-month OMOOBA warranty.',
    inStock: true,
  },
  {
    slug: 'ipad-pro-13-m3',
    sku: 'AP-IPP13',
    name: 'iPad Pro 13"',
    brandSlug: 'apple',
    categorySlug: 'tablets',
    price: 1550000,
    compareAt: null,
    image: '/products/tablet.png',
    condition: 'NEW',
    description: 'Impossibly thin, impossibly powerful. The Ultra Retina XDR tandem OLED display and M4 chip make this the ultimate canvas for artists, editors and note-takers alike.',
    inStock: true,
  },
  {
    slug: 'galaxy-tab-s9-ultra',
    sku: 'SA-TS9U',
    name: 'Galaxy Tab S9 Ultra',
    brandSlug: 'samsung',
    categorySlug: 'tablets',
    price: 1290000,
    compareAt: 1390000,
    image: '/products/tablet.png',
    condition: 'NEW',
    description: 'A giant, gorgeous AMOLED canvas that doubles as your second screen and sketchpad. Water resistant and ready for anything, with the S Pen included.',
    inStock: true,
  },
  {
    slug: 'sony-wh-1000xm5',
    sku: 'SO-XM5',
    name: 'Sony WH-1000XM5',
    brandSlug: 'sony',
    categorySlug: 'audio',
    price: 420000,
    compareAt: 480000,
    image: '/products/headphones.png',
    condition: 'NEW',
    description: 'The benchmark for wireless noise cancellation. Two processors and eight microphones silence the world while a refined driver delivers warm, detailed sound for hours on end.',
    inStock: true,
  },
  {
    slug: 'airpods-pro-2',
    sku: 'AP-APP2',
    name: 'AirPods Pro (2nd gen)',
    brandSlug: 'apple',
    categorySlug: 'audio',
    price: 285000,
    compareAt: null,
    image: '/products/earbuds.png',
    condition: 'NEW',
    description: 'Reengineered for richer sound and smarter noise control. Adaptive Audio tunes itself to your surroundings while the USB-C case tops up in minutes.',
    inStock: true,
  },
  {
    slug: 'apple-watch-ultra-2',
    sku: 'AP-AWU2',
    name: 'Apple Watch Ultra 2',
    brandSlug: 'apple',
    categorySlug: 'wearables',
    price: 780000,
    compareAt: null,
    image: '/products/smartwatch.png',
    condition: 'NEW',
    description: 'Built for the extremes. A rugged titanium case, blindingly bright display and multi-day battery make this the watch for athletes, divers and explorers.',
    inStock: true,
  },
  {
    slug: 'galaxy-watch-6-classic',
    sku: 'SA-GW6C',
    name: 'Galaxy Watch 6 Classic',
    brandSlug: 'samsung',
    categorySlug: 'wearables',
    price: 360000,
    compareAt: 410000,
    image: '/products/smartwatch.png',
    condition: 'NEW',
    description: 'A timeless design with the tactile rotating bezel back in action. Deep health insights and a premium sapphire display make it the smartwatch to be seen in.',
    inStock: false,
  },
]

async function main() {
  console.log('Seeding database...')

  // Insert Brands
  const brandIds: Record<string, string> = {}
  for (const b of BRANDS) {
    const brand = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: {},
      create: { name: b.name, slug: b.slug },
    })
    brandIds[b.slug] = brand.id
  }

  // Insert Categories
  const categoryIds: Record<string, string> = {}
  for (const c of CATEGORIES) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: { name: c.name, slug: c.slug, description: c.description },
    })
    categoryIds[c.slug] = cat.id
  }

  // Insert Products
  for (const p of products) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        brandId: brandIds[p.brandSlug],
        categoryId: categoryIds[p.categorySlug],
        price: p.price,
        costPrice: p.compareAt,
        description: p.description,
        condition: p.condition,
        status: p.inStock ? 'ACTIVE' : 'OUT_OF_STOCK',
      },
    })

    // Upsert primary image
    await prisma.productImage.create({
      data: {
        productId: product.id,
        imageUrl: p.image,
        thumbnail: true,
        displayOrder: 1,
      },
    })
  }

  console.log('Seeding completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
