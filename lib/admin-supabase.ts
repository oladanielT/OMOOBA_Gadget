import { supabase } from '@/lib/supabase'

type ProductFormData = {
  name: string
  slug: string
  description: string
  price: string | number
  compareAtPrice?: string | number | null
  sku: string
  status: string
  categoryId: string
  brandId: string
  condition: string
  conditionGrade?: string
  warranty?: string
  processor?: string
  ram?: string
  storage?: string
  display?: string
  camera?: string
  battery?: string
  includedAccessories?: string
  colors?: string
  imageUrls?: string[]
}

type UploadedMediaAsset = {
  id: string
  filename: string
  url: string
  mimetype: string
  size: number
  createdAt: string
}

type StudentDealFormData = {
  title: string
  slug: string
  description?: string
  discountType: string
  discountValue: string | number
  eligibility: string
  productId?: string | null
  categoryId?: string | null
  validFrom: string
  validTo?: string | null
  status: string
}

export type AdminDeliveryMethod = {
  id: string
  code: string
  name: string
  description: string | null
  fee: number
  estimatedDelivery: string | null
  status: 'ACTIVE' | 'INACTIVE'
  displayOrder: number
}

export type AdminDeliveryMethodInput = Omit<AdminDeliveryMethod, 'id'>

export async function getAdminDeliveryMethods(): Promise<AdminDeliveryMethod[]> {
  const { data, error } = await supabase
    .from('DeliveryMethod')
    .select('id, code, name, description, fee, estimatedDelivery, status, displayOrder')
    .order('displayOrder', { ascending: true })

  if (error) throw error
  return (data || []).map((method: any) => ({ ...method, fee: Number(method.fee) }))
}

export async function createAdminDeliveryMethod(payload: AdminDeliveryMethodInput) {
  const { data, error } = await supabase
    .from('DeliveryMethod')
    .insert(payload)
    .select('*')
    .single()

  if (error) throw error
  return data
}

export async function updateAdminDeliveryMethod(id: string, payload: AdminDeliveryMethodInput) {
  const { data, error } = await supabase
    .from('DeliveryMethod')
    .update({ ...payload, updatedAt: new Date().toISOString() })
    .eq('id', id)
    .select('*')
    .single()

  if (error) throw error
  return data
}

export async function deleteAdminDeliveryMethod(id: string) {
  const { error } = await supabase.from('DeliveryMethod').delete().eq('id', id)
  if (error) throw error
}

function toNullableNumber(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === '') return null
  return Number(value)
}

function productPayload(data: ProductFormData) {
  return {
    name: data.name,
    slug: data.slug,
    description: data.description,
    price: Number(data.price),
    costPrice: toNullableNumber(data.compareAtPrice),
    sku: data.sku,
    status: data.status,
    categoryId: data.categoryId,
    brandId: data.brandId,
    condition: data.condition,
    conditionGrade: data.conditionGrade || null,
    warranty: data.warranty || null,
    processor: data.processor || null,
    ram: data.ram || null,
    storage: data.storage || null,
    display: data.display || null,
    camera: data.camera || null,
    battery: data.battery || null,
    includedAccessories: data.includedAccessories || null,
    colors: data.colors || null,
  }
}

export async function getAdminProducts() {
  const { data, error } = await supabase
    .from('Product')
    .select(`
      id,
      name,
      slug,
      sku,
      price,
      costPrice,
      status,
      brandId,
      categoryId,
      category:Category ( name ),
      images:ProductImage ( imageUrl )
    `)
    .order('createdAt', { ascending: false })

  if (error) throw error
  return data || []
}

export async function getAdminProductById(id: string) {
  const { data, error } = await supabase
    .from('Product')
    .select('*, images:ProductImage ( id, imageUrl, thumbnail, displayOrder, altText )')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

export async function createAdminProduct(data: ProductFormData) {
  const { data: product, error } = await supabase
    .from('Product')
    .insert(productPayload(data))
    .select('id')
    .single()

  if (error) throw error

  await supabase
    .from('Inventory')
    .insert({ productId: product.id, quantity: 0, minimumStock: 5 })

  if (data.imageUrls?.length) {
    const { error: imageError } = await supabase.from('ProductImage').insert(
      data.imageUrls.map((imageUrl, index) => ({
        productId: product.id,
        imageUrl,
        thumbnail: index === 0,
        displayOrder: index,
        altText: data.name,
      })),
    )

    if (imageError) throw imageError
  }

  return product
}

export async function updateAdminProduct(id: string, data: ProductFormData) {
  const { data: product, error } = await supabase
    .from('Product')
    .update(productPayload(data))
    .eq('id', id)
    .select('id')
    .single()

  if (error) throw error
  return product
}

export async function deleteAdminProduct(id: string) {
  const { error } = await supabase.from('Product').delete().eq('id', id)
  if (error) throw error
}

export async function getAdminStudentDealProducts() {
  const { data, error } = await supabase
    .from('Product')
    .select(`
      id,
      name,
      sku,
      price,
      discountPrice,
      studentDeal,
      status,
      category:Category ( id, name ),
      brand:Brand ( name ),
      images:ProductImage ( imageUrl )
    `)
    .order('createdAt', { ascending: false })

  if (error) throw error
  return data || []
}

export async function updateAdminProductStudentDeal(productId: string, studentDeal: boolean) {
  const { error } = await supabase
    .from('Product')
    .update({ studentDeal, updatedAt: new Date().toISOString() })
    .eq('id', productId)

  if (error) throw error
}

export async function getAdminStudentDeals() {
  const { data, error } = await supabase
    .from('StudentDeal')
    .select(`
      *,
      product:Product ( id, name, sku, price ),
      category:Category ( id, name )
    `)
    .order('createdAt', { ascending: false })

  if (error) throw error
  return data || []
}

function studentDealPayload(payload: StudentDealFormData) {
  return {
    title: payload.title,
    slug: payload.slug,
    description: payload.description || null,
    discountType: payload.discountType,
    discountValue: Number(payload.discountValue),
    eligibility: payload.eligibility,
    productId: payload.productId || null,
    categoryId: payload.categoryId || null,
    validFrom: new Date(payload.validFrom).toISOString(),
    validTo: payload.validTo ? new Date(payload.validTo).toISOString() : null,
    status: payload.status,
    updatedAt: new Date().toISOString(),
  }
}

export async function createAdminStudentDeal(payload: StudentDealFormData) {
  const { error } = await supabase.from('StudentDeal').insert(studentDealPayload(payload))
  if (error) throw error

  if (payload.productId && payload.status === 'ACTIVE') {
    await updateAdminProductStudentDeal(payload.productId, true)
  }
}

export async function updateAdminStudentDealStatus(id: string, status: string) {
  const { error } = await supabase
    .from('StudentDeal')
    .update({ status, updatedAt: new Date().toISOString() })
    .eq('id', id)

  if (error) throw error
}

export async function deleteAdminStudentDeal(id: string) {
  const { error } = await supabase.from('StudentDeal').delete().eq('id', id)
  if (error) throw error
}

export async function getAdminCategories() {
  const { data, error } = await supabase
    .from('Category')
    .select('id, name, slug, status, description, displayOrder')
    .order('displayOrder', { ascending: true })
    .order('name', { ascending: true })

  if (error) throw error
  return data || []
}

export async function saveAdminCategory(payload: { id?: string; name: string; slug: string; status: string }) {
  if (payload.id) {
    const { error } = await supabase
      .from('Category')
      .update({ name: payload.name, slug: payload.slug, status: payload.status })
      .eq('id', payload.id)
    if (error) throw error
    return
  }

  const { error } = await supabase
    .from('Category')
    .insert({ name: payload.name, slug: payload.slug, status: payload.status })
  if (error) throw error
}

export async function deleteAdminCategory(id: string) {
  const { error } = await supabase.from('Category').delete().eq('id', id)
  if (error) throw error
}

export async function getAdminBrands() {
  const { data, error } = await supabase
    .from('Brand')
    .select('id, name, slug, status, featured')
    .order('name', { ascending: true })

  if (error) throw error
  return data || []
}

export async function saveAdminBrand(payload: { id?: string; name: string; slug: string; status: string }) {
  if (payload.id) {
    const { error } = await supabase
      .from('Brand')
      .update({ name: payload.name, slug: payload.slug, status: payload.status })
      .eq('id', payload.id)
    if (error) throw error
    return
  }

  const { error } = await supabase
    .from('Brand')
    .insert({ name: payload.name, slug: payload.slug, status: payload.status })
  if (error) throw error
}

export async function deleteAdminBrand(id: string) {
  const { error } = await supabase.from('Brand').delete().eq('id', id)
  if (error) throw error
}

export async function getAdminInventory() {
  const { data, error } = await supabase
    .from('Inventory')
    .select('id, quantity, warehouseLocation, product:Product ( id, name, sku )')
    .order('lastUpdated', { ascending: false })

  if (error) throw error
  return data || []
}

export async function updateAdminInventory(updates: Array<{ id: string; quantity: string | number; warehouseLocation?: string | null }>) {
  const results = await Promise.all(
    updates.map((update) =>
      supabase
        .from('Inventory')
        .update({
          quantity: Number(update.quantity),
          warehouseLocation: update.warehouseLocation || null,
          lastUpdated: new Date().toISOString(),
        })
        .eq('id', update.id),
    ),
  )

  const failed = results.find((result) => result.error)
  if (failed?.error) throw failed.error
}

export async function getAdminUsers() {
  const { data, error } = await supabase
    .from('User')
    .select('id, firstName, lastName, email, role, status, createdAt')
    .order('createdAt', { ascending: false })

  if (error) throw error
  return data || []
}

export async function updateAdminUserRole(id: string, role: string) {
  const { error } = await supabase.from('User').update({ role, updatedAt: new Date().toISOString() }).eq('id', id)
  if (error) throw error
}

export async function updateAdminUserStatus(id: string, status: string) {
  const { error } = await supabase.from('User').update({ status, updatedAt: new Date().toISOString() }).eq('id', id)
  if (error) throw error
}

export async function deleteAdminUser(id: string) {
  const { error } = await supabase.from('User').delete().eq('id', id)
  if (error) throw error
}

export async function getAdminDashboardData() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const now = new Date()
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const currentYear = now.getFullYear()

  const [
    orders,
    customers,
    repairs,
    lowStock,
    recentOrders,
    allOrders,
    allCustomers,
    allRepairs,
  ] = await Promise.all([
    supabase.from('Order').select('id, total, createdAt', { count: 'exact', head: false }).gte('createdAt', today.toISOString()),
    supabase.from('User').select('id', { count: 'exact', head: true }).eq('role', 'CUSTOMER').eq('status', 'ACTIVE'),
    supabase.from('RepairRequest').select('id', { count: 'exact', head: true }).neq('status', 'COMPLETED'),
    supabase.from('Inventory').select('id, quantity, minimumStock, product:Product ( name, sku )').lt('quantity', 5).limit(10),
    supabase.from('Order').select('id, orderNumber, total, createdAt, customer:User ( email )').order('createdAt', { ascending: false }).limit(5),
    supabase.from('Order').select('id, total, createdAt'),
    supabase.from('User').select('id, status, createdAt').eq('role', 'CUSTOMER'),
    supabase.from('RepairRequest').select('id, status, createdAt'),
  ])

  for (const result of [orders, customers, repairs, lowStock, recentOrders, allOrders, allCustomers, allRepairs]) {
    if (result.error) throw result.error
  }

  const revenueToday = (orders.data || []).reduce((sum: number, order: any) => sum + Number(order.total || 0), 0)
  const orderRows = allOrders.data || []
  const customerRows = allCustomers.data || []
  const repairRows = allRepairs.data || []
  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const monthlyRevenue = new Map<string, number>()

  for (const order of orderRows) {
    const date = new Date(order.createdAt)
    if (date.getFullYear() !== currentYear) continue
    const key = monthLabels[date.getMonth()]
    monthlyRevenue.set(key, (monthlyRevenue.get(key) || 0) + Number(order.total || 0))
  }

  const currentMonthOrders = orderRows.filter((order: any) => {
    const date = new Date(order.createdAt)
    return date >= currentMonthStart && date < nextMonthStart
  })

  const previousMonthOrders = orderRows.filter((order: any) => {
    const date = new Date(order.createdAt)
    return date >= previousMonthStart && date < currentMonthStart
  })

  const currentMonthCustomers = customerRows.filter((customer: any) => {
    const date = new Date(customer.createdAt)
    return date >= currentMonthStart && date < nextMonthStart
  })

  const previousMonthCustomers = customerRows.filter((customer: any) => {
    const date = new Date(customer.createdAt)
    return date >= previousMonthStart && date < currentMonthStart
  })

  const currentMonthRepairs = repairRows.filter((repair: any) => {
    const date = new Date(repair.createdAt)
    return date >= currentMonthStart && date < nextMonthStart && repair.status !== 'COMPLETED'
  })

  const previousMonthRepairs = repairRows.filter((repair: any) => {
    const date = new Date(repair.createdAt)
    return date >= previousMonthStart && date < currentMonthStart && repair.status !== 'COMPLETED'
  })

  const sumRevenue = (rows: any[]) => rows.reduce((sum: number, order: any) => sum + Number(order.total || 0), 0)
  const percentChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? '+100%' : '0%'
    const change = ((current - previous) / previous) * 100
    const sign = change > 0 ? '+' : ''
    return `${sign}${change.toFixed(1)}%`
  }

  const currentMonthRevenue = sumRevenue(currentMonthOrders)
  const previousMonthRevenue = sumRevenue(previousMonthOrders)
  const repairStatusLabels: Record<string, string> = {
    SUBMITTED: 'Incoming',
    DIAGNOSING: 'Diagnosing',
    REPAIRING: 'Repairing',
    COMPLETED: 'Completed',
  }
  const repairQueue = ['SUBMITTED', 'DIAGNOSING', 'REPAIRING', 'COMPLETED'].map((status) => ({
    status,
    label: repairStatusLabels[status],
    count: repairRows.filter((repair: any) => repair.status === status).length,
  }))

  return {
    kpis: [
      { title: 'Orders Today', value: orders.count || 0, trend: currentMonthOrders.length >= previousMonthOrders.length ? 'up' : 'down', change: percentChange(currentMonthOrders.length, previousMonthOrders.length) },
      { title: 'Revenue Today', value: revenueToday, trend: currentMonthRevenue >= previousMonthRevenue ? 'up' : 'down', change: percentChange(currentMonthRevenue, previousMonthRevenue) },
      { title: 'Active Customers', value: customers.count || 0, trend: currentMonthCustomers.length >= previousMonthCustomers.length ? 'up' : 'down', change: percentChange(currentMonthCustomers.length, previousMonthCustomers.length) },
      { title: 'Pending Repairs', value: repairs.count || 0, trend: currentMonthRepairs.length <= previousMonthRepairs.length ? 'down' : 'up', change: percentChange(currentMonthRepairs.length, previousMonthRepairs.length) },
    ],
    revenueByMonth: monthLabels.map((name) => ({ name, total: monthlyRevenue.get(name) || 0 })),
    lowStock: (lowStock.data || []).map((item: any) => ({
      id: item.id,
      name: item.product?.name || 'Unknown product',
      sku: item.product?.sku || '',
      quantity: item.quantity,
      min: item.minimumStock,
    })),
    recentOrders: (recentOrders.data || []).map((order: any) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      total: Number(order.total || 0),
      customerEmail: order.customer?.email || 'Unknown customer',
      createdAt: order.createdAt,
    })),
    repairQueue,
  }
}

export async function getAdminOrders() {
  const { data, error } = await supabase
    .from('Order')
    .select(`
      id,
      orderNumber,
      total,
      paymentStatus,
      orderStatus,
      createdAt,
      customer:User ( firstName, lastName, email )
    `)
    .order('createdAt', { ascending: false })

  if (error) throw error
  return data || []
}

export async function getAdminOrderById(id: string) {
  const { data, error } = await supabase
    .from('Order')
    .select(`
      *,
      customer:User ( firstName, lastName, email, phone ),
      items:OrderItem (
        id,
        quantity,
        unitPrice,
        subtotal,
        product:Product ( name, sku )
      ),
      payments:Payment ( reference, provider, amount, status, paidAt, verified )
    `)
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

export async function updateAdminOrderStatus(id: string, status: string) {
  const { error } = await supabase
    .from('Order')
    .update({ orderStatus: status, updatedAt: new Date().toISOString() })
    .eq('id', id)

  if (error) throw error
}

export async function getAdminReviews() {
  const { data, error } = await supabase
    .from('Review')
    .select(`
      id,
      rating,
      comment,
      status,
      createdAt,
      product:Product ( name, sku ),
      user:User ( firstName, lastName )
    `)
    .order('createdAt', { ascending: false })

  if (error) throw error
  return data || []
}

export async function updateAdminReviewStatus(id: string, status: string) {
  const { error } = await supabase
    .from('Review')
    .update({ status, updatedAt: new Date().toISOString() })
    .eq('id', id)

  if (error) throw error
}

export async function deleteAdminReview(id: string) {
  const { error } = await supabase.from('Review').delete().eq('id', id)
  if (error) throw error
}

export async function getAdminRepairs() {
  const { data, error } = await supabase
    .from('RepairRequest')
    .select(`
      *,
      customer:User ( firstName, lastName, email ),
      images:RepairImage ( imageUrl )
    `)
    .order('createdAt', { ascending: false })

  if (error) throw error
  return data || []
}

export async function updateAdminRepair(id: string, payload: { status: string; estimatedCost: number | null; assignedTechnician: string }) {
  const { error } = await supabase
    .from('RepairRequest')
    .update({
      status: payload.status,
      estimatedCost: payload.estimatedCost,
      assignedTechnician: payload.assignedTechnician || null,
      updatedAt: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) throw error
}

export async function getAdminTradeIns() {
  const { data, error } = await supabase
    .from('TradeInRequest')
    .select(`
      *,
      customer:User ( firstName, lastName, email ),
      images:TradeInImage ( imageUrl )
    `)
    .order('submittedAt', { ascending: false })

  if (error) throw error
  return data || []
}

export async function updateAdminTradeIn(id: string, payload: { status: string; estimatedValue: number | null }) {
  const { error } = await supabase
    .from('TradeInRequest')
    .update({
      status: payload.status,
      estimatedValue: payload.estimatedValue,
    })
    .eq('id', id)

  if (error) throw error
}

export async function getAdminCoupons() {
  const { data, error } = await supabase
    .from('Coupon')
    .select('*')
    .order('createdAt', { ascending: false })

  if (error) throw error
  return data || []
}

export async function createAdminCoupon(payload: {
  code: string
  discountType: string
  discountValue: string | number
  minOrderValue?: string | number | null
  maxUsage?: string | number | null
  validFrom: string
  validTo: string
}) {
  const { error } = await supabase.from('Coupon').insert({
    code: payload.code,
    discountType: payload.discountType,
    discountValue: Number(payload.discountValue),
    minOrderValue: toNullableNumber(payload.minOrderValue),
    maxUsage: payload.maxUsage ? Number(payload.maxUsage) : null,
    validFrom: new Date(payload.validFrom).toISOString(),
    validTo: new Date(payload.validTo).toISOString(),
    status: 'ACTIVE',
  })

  if (error) throw error
}

export async function deleteAdminCoupon(id: string) {
  const { error } = await supabase.from('Coupon').delete().eq('id', id)
  if (error) throw error
}

export async function getAdminBanners() {
  const { data, error } = await supabase
    .from('Banner')
    .select('*')
    .order('priority', { ascending: true })
    .order('createdAt', { ascending: false })

  if (error) throw error
  return data || []
}

export async function createAdminBanner(payload: { title: string; imageUrl: string; status: string; priority: number }) {
  const { error } = await supabase.from('Banner').insert(payload)
  if (error) throw error
}

export async function updateAdminBanner(id: string, updates: Record<string, unknown>) {
  const { error } = await supabase
    .from('Banner')
    .update({ ...updates, updatedAt: new Date().toISOString() })
    .eq('id', id)

  if (error) throw error
}

export async function deleteAdminBanner(id: string) {
  const { error } = await supabase.from('Banner').delete().eq('id', id)
  if (error) throw error
}

export async function getAdminMediaAssets() {
  const { data, error } = await supabase
    .from('MediaAsset')
    .select('*')
    .order('createdAt', { ascending: false })

  if (error) throw error
  return data || []
}

async function uploadCompressedAdminImage(file: File): Promise<UploadedMediaAsset> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
  if (sessionError) throw sessionError

  const token = sessionData.session?.access_token
  if (!token) {
    throw new Error('You must be signed in to upload media.')
  }

  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch('/api/admin/media/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  })

  if (!response.ok) {
    const result = await response.json().catch(() => null)
    throw new Error(result?.message || 'Failed to upload media')
  }

  const result = await response.json()
  return result.data
}

export async function uploadAdminMediaAsset(file: File) {
  await uploadCompressedAdminImage(file)
}

export async function uploadAdminProductImage(productId: string, file: File, altText?: string) {
  const asset = await uploadCompressedAdminImage(file)

  const { data: existingImages, error: countError } = await supabase
    .from('ProductImage')
    .select('id')
    .eq('productId', productId)

  if (countError) throw countError

  const displayOrder = existingImages?.length || 0
  const { data, error } = await supabase
    .from('ProductImage')
    .insert({
      productId,
      imageUrl: asset.url,
      thumbnail: displayOrder === 0,
      displayOrder,
      altText: altText || asset.filename,
    })
    .select('id, imageUrl, thumbnail, displayOrder, altText')
    .single()

  if (error) throw error
  return data
}

export async function uploadAdminProductImageDraft(file: File) {
  return uploadCompressedAdminImage(file)
}

export async function deleteAdminProductImage(id: string) {
  const { error } = await supabase.from('ProductImage').delete().eq('id', id)
  if (error) throw error
}

export async function deleteAdminMediaAsset(id: string) {
  const { data, error: fetchError } = await supabase.from('MediaAsset').select('url').eq('id', id).single()
  if (fetchError) throw fetchError

  const url = data?.url || ''
  const marker = '/storage/v1/object/public/media/'
  const path = url.includes(marker) ? decodeURIComponent(url.split(marker)[1]) : ''
  if (path) {
    const remove = await supabase.storage.from('media').remove([path])
    if (remove.error) throw remove.error
  }

  const { error } = await supabase.from('MediaAsset').delete().eq('id', id)
  if (error) throw error
}

export async function getAdminCustomers() {
  const { data, error } = await supabase
    .from('User')
    .select(`
      id,
      firstName,
      lastName,
      email,
      phone,
      status,
      createdAt,
      orders:Order ( id, total, orderStatus, createdAt ),
      repairs:RepairRequest ( id ),
      tradeIns:TradeInRequest ( id ),
      studentProfiles:StudentProfile ( id, verificationStatus ),
      supportTickets:SupportTicket ( id, status ),
      followUps:CustomerFollowUp!CustomerFollowUp_customerId_fkey ( id, status, dueAt )
    `)
    .eq('role', 'CUSTOMER')
    .order('createdAt', { ascending: false })

  if (error) throw error

  return (data || []).map((customer: any) => {
    const spent = (customer.orders || []).reduce((sum: number, order: any) => sum + Number(order.total || 0), 0)
    const orderCount = (customer.orders || []).length
    const repairCount = (customer.repairs || []).length
    const tradeInCount = (customer.tradeIns || []).length
    const studentProfile = (customer.studentProfiles || [])[0]
    const supportTickets = customer.supportTickets || []
    const followUps = customer.followUps || []
    const openSupportTickets = supportTickets.filter((ticket: any) => !['RESOLVED', 'CLOSED'].includes(ticket.status)).length
    const pendingFollowUps = followUps.filter((followUp: any) => followUp.status !== 'COMPLETED').length
    const tags = [
      customer.status === 'ACTIVE' ? 'active' : 'inactive',
      spent >= 1000000 || orderCount >= 5 ? 'vip' : null,
      studentProfile ? 'student' : null,
      repairCount > 0 ? 'repair' : null,
      tradeInCount > 0 ? 'trade-in' : null,
      openSupportTickets > 0 ? 'support' : null,
      pendingFollowUps > 0 ? 'follow-up' : null,
      orderCount === 0 ? 'new lead' : null,
    ].filter(Boolean)

    return {
      id: customer.id,
      name: `${customer.firstName || ''} ${customer.lastName || ''}`.trim() || customer.email,
      email: customer.email,
      phone: customer.phone || '-',
      status: customer.status,
      createdAt: customer.createdAt,
      orders: orderCount,
      spent,
      repairs: repairCount,
      tradeIns: tradeInCount,
      student: Boolean(studentProfile),
      studentStatus: studentProfile?.verificationStatus || null,
      supportTickets: supportTickets.length,
      openSupportTickets,
      followUps: followUps.length,
      pendingFollowUps,
      tags,
    }
  })
}

export async function getAdminCustomerById(id: string) {
  const { data, error } = await supabase
    .from('User')
    .select(`
      id,
      firstName,
      lastName,
      email,
      phone,
      avatar,
      status,
      createdAt,
      orders:Order (
        id,
        orderNumber,
        total,
        paymentStatus,
        orderStatus,
        createdAt
      ),
      repairs:RepairRequest (
        id,
        ticketNumber,
        deviceBrand,
        deviceModel,
        status,
        estimatedCost,
        createdAt
      ),
      tradeIns:TradeInRequest (
        id,
        deviceName,
        condition,
        status,
        estimatedValue,
        submittedAt
      ),
      studentProfiles:StudentProfile (
        id,
        institutionName,
        studentId,
        verificationStatus,
        verifiedAt,
        expiresAt
      ),
      supportTickets:SupportTicket (
        id,
        ticketNumber,
        subject,
        category,
        priority,
        status,
        createdAt
      ),
      followUps:CustomerFollowUp!CustomerFollowUp_customerId_fkey (
        id,
        title,
        note,
        channel,
        status,
        dueAt,
        completedAt,
        createdAt
      )
    `)
    .eq('id', id)
    .eq('role', 'CUSTOMER')
    .single()

  if (error) throw error

  const orders = data.orders || []
  const repairs = data.repairs || []
  const tradeIns = data.tradeIns || []
  const studentProfiles = data.studentProfiles || []
  const supportTickets = data.supportTickets || []
  const followUps = data.followUps || []
  const spent = orders.reduce((sum: number, order: any) => sum + Number(order.total || 0), 0)
  const averageOrder = orders.length ? spent / orders.length : 0
  const tags = [
    data.status === 'ACTIVE' ? 'active' : 'inactive',
    spent >= 1000000 || orders.length >= 5 ? 'vip' : null,
    studentProfiles.length > 0 ? 'student' : null,
    repairs.length > 0 ? 'repair customer' : null,
    tradeIns.length > 0 ? 'trade-in customer' : null,
    supportTickets.some((ticket: any) => !['RESOLVED', 'CLOSED'].includes(ticket.status)) ? 'support' : null,
    followUps.some((followUp: any) => followUp.status !== 'COMPLETED') ? 'follow-up' : null,
    orders.length === 0 ? 'new lead' : null,
  ].filter(Boolean)

  return {
    id: data.id,
    name: `${data.firstName || ''} ${data.lastName || ''}`.trim() || data.email,
    email: data.email,
    phone: data.phone || '-',
    avatar: data.avatar,
    status: data.status,
    registeredAt: data.createdAt,
    totalOrders: orders.length,
    lifetimeSpend: spent,
    averageOrder,
    tags,
    orders: orders
      .map((order: any) => ({ ...order, total: Number(order.total || 0) }))
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    repairs: repairs
      .map((repair: any) => ({ ...repair, estimatedCost: repair.estimatedCost ? Number(repair.estimatedCost) : null }))
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    tradeIns: tradeIns
      .map((tradeIn: any) => ({ ...tradeIn, estimatedValue: tradeIn.estimatedValue ? Number(tradeIn.estimatedValue) : null }))
      .sort((a: any, b: any) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()),
    studentProfile: studentProfiles[0] || null,
    supportTickets: supportTickets.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    followUps: followUps.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
  }
}

export async function getAdminAnalytics() {
  const now = new Date()
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const currentYear = now.getFullYear()

  const [orders, customers, recentSales] = await Promise.all([
    supabase.from('Order').select('id, total, paymentStatus, orderStatus, createdAt'),
    supabase.from('User').select('id, status, createdAt').eq('role', 'CUSTOMER'),
    supabase
      .from('Order')
      .select('id, total, createdAt, customer:User ( firstName, lastName, email )')
      .order('createdAt', { ascending: false })
      .limit(5),
  ])

  for (const result of [orders, customers, recentSales]) {
    if (result.error) throw result.error
  }

  const orderRows = orders.data || []
  const customerRows = customers.data || []
  const monthly = new Map<string, number>()
  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

  for (const order of orderRows) {
    const date = new Date(order.createdAt)
    if (date.getFullYear() !== currentYear) continue
    const key = monthLabels[date.getMonth()]
    monthly.set(key, (monthly.get(key) || 0) + Number(order.total || 0))
  }

  const currentMonthOrders = orderRows.filter((order) => {
    const date = new Date(order.createdAt)
    return date >= currentMonthStart && date < nextMonthStart
  })

  const previousMonthOrders = orderRows.filter((order) => {
    const date = new Date(order.createdAt)
    return date >= previousMonthStart && date < currentMonthStart
  })

  const currentMonthCustomers = customerRows.filter((customer) => {
    const date = new Date(customer.createdAt)
    return date >= currentMonthStart && date < nextMonthStart
  })

  const previousMonthCustomers = customerRows.filter((customer) => {
    const date = new Date(customer.createdAt)
    return date >= previousMonthStart && date < currentMonthStart
  })

  const sumRevenue = (rows: any[]) => rows.reduce((sum: number, order: any) => sum + Number(order.total || 0), 0)
  const percentChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? '+100%' : '0%'
    const change = ((current - previous) / previous) * 100
    const sign = change > 0 ? '+' : ''
    return `${sign}${change.toFixed(1)}%`
  }

  const totalRevenue = sumRevenue(orderRows)
  const currentMonthRevenue = sumRevenue(currentMonthOrders)
  const previousMonthRevenue = sumRevenue(previousMonthOrders)
  const activeCustomers = customerRows.filter((customer) => customer.status === 'ACTIVE').length
  const openOrders = orderRows.filter((order) => !['DELIVERED', 'CANCELLED'].includes(order.orderStatus)).length

  return {
    totalRevenue,
    totalOrders: orderRows.length,
    totalCustomers: customerRows.length,
    activeCustomers,
    openOrders,
    salesThisMonth: currentMonthOrders.length,
    revenueChange: percentChange(currentMonthRevenue, previousMonthRevenue),
    ordersChange: percentChange(currentMonthOrders.length, previousMonthOrders.length),
    customersChange: percentChange(currentMonthCustomers.length, previousMonthCustomers.length),
    revenueByMonth: monthLabels.map((name) => ({ name, total: monthly.get(name) || 0 })),
    recentSales: (recentSales.data || []).map((order: any) => ({
      id: order.id,
      customerName: `${order.customer?.firstName || ''} ${order.customer?.lastName || ''}`.trim() || 'Customer',
      customerEmail: order.customer?.email || '',
      total: Number(order.total || 0),
      createdAt: order.createdAt,
    })),
  }
}

export async function getAdminReportsData(filters?: { dateFrom?: string; dateTo?: string }) {
  const dateFrom = filters?.dateFrom ? new Date(filters.dateFrom) : null
  const dateTo = filters?.dateTo ? new Date(filters.dateTo) : null
  if (dateTo) dateTo.setHours(23, 59, 59, 999)

  let ordersQuery = supabase
    .from('Order')
    .select(`
      id,
      orderNumber,
      subtotal,
      discount,
      deliveryFee,
      tax,
      total,
      paymentStatus,
      orderStatus,
      createdAt,
      customer:User ( firstName, lastName, email ),
      items:OrderItem (
        id,
        quantity,
        unitPrice,
        subtotal,
        product:Product ( id, name, sku )
      )
    `)
    .order('createdAt', { ascending: false })

  let repairsQuery = supabase
    .from('RepairRequest')
    .select('id, ticketNumber, status, estimatedCost, createdAt')
    .order('createdAt', { ascending: false })

  let tradeInsQuery = supabase
    .from('TradeInRequest')
    .select('id, deviceName, condition, status, estimatedValue, submittedAt')
    .order('submittedAt', { ascending: false })

  if (dateFrom) {
    ordersQuery = ordersQuery.gte('createdAt', dateFrom.toISOString())
    repairsQuery = repairsQuery.gte('createdAt', dateFrom.toISOString())
    tradeInsQuery = tradeInsQuery.gte('submittedAt', dateFrom.toISOString())
  }

  if (dateTo) {
    ordersQuery = ordersQuery.lte('createdAt', dateTo.toISOString())
    repairsQuery = repairsQuery.lte('createdAt', dateTo.toISOString())
    tradeInsQuery = tradeInsQuery.lte('submittedAt', dateTo.toISOString())
  }

  const [orders, inventory, repairs, tradeIns] = await Promise.all([
    ordersQuery,
    supabase
      .from('Inventory')
      .select('id, quantity, minimumStock, maximumStock, warehouseLocation, product:Product ( id, name, sku, price, costPrice, status )')
      .order('lastUpdated', { ascending: false }),
    repairsQuery,
    tradeInsQuery,
  ])

  for (const result of [orders, inventory, repairs, tradeIns]) {
    if (result.error) throw result.error
  }

  const orderRows = orders.data || []
  const inventoryRows = inventory.data || []
  const repairRows = repairs.data || []
  const tradeInRows = tradeIns.data || []

  const revenue = orderRows.reduce((sum: number, order: any) => sum + Number(order.total || 0), 0)
  const paidRevenue = orderRows
    .filter((order: any) => order.paymentStatus === 'PAID')
    .reduce((sum: number, order: any) => sum + Number(order.total || 0), 0)
  const averageOrderValue = orderRows.length ? revenue / orderRows.length : 0

  const statusCounts = orderRows.reduce((counts: Record<string, number>, order: any) => {
    counts[order.orderStatus] = (counts[order.orderStatus] || 0) + 1
    return counts
  }, {})

  const paymentCounts = orderRows.reduce((counts: Record<string, number>, order: any) => {
    counts[order.paymentStatus] = (counts[order.paymentStatus] || 0) + 1
    return counts
  }, {})

  const topProductsById = new Map<string, { id: string; name: string; sku: string; units: number; revenue: number }>()
  for (const order of orderRows) {
    for (const item of order.items || []) {
      const product = (Array.isArray(item.product) ? item.product[0] : item.product) || {}
      const key = product.id || item.id
      const current = topProductsById.get(key) || {
        id: key,
        name: product.name || 'Unknown product',
        sku: product.sku || '',
        units: 0,
        revenue: 0,
      }
      current.units += Number(item.quantity || 0)
      current.revenue += Number(item.subtotal || 0)
      topProductsById.set(key, current)
    }
  }

  const inventoryValue = inventoryRows.reduce((sum: number, item: any) => {
    const product = item.product || {}
    return sum + Number(item.quantity || 0) * Number(product.costPrice || product.price || 0)
  }, 0)

  const lowStockItems = inventoryRows
    .filter((item: any) => Number(item.quantity || 0) <= Number(item.minimumStock || 0))
    .map((item: any) => ({
      id: item.id,
      name: item.product?.name || 'Unknown product',
      sku: item.product?.sku || '',
      quantity: Number(item.quantity || 0),
      minimumStock: Number(item.minimumStock || 0),
      warehouseLocation: item.warehouseLocation || '-',
    }))

  const repairCounts = repairRows.reduce((counts: Record<string, number>, repair: any) => {
    counts[repair.status] = (counts[repair.status] || 0) + 1
    return counts
  }, {})

  const tradeInCounts = tradeInRows.reduce((counts: Record<string, number>, tradeIn: any) => {
    counts[tradeIn.status] = (counts[tradeIn.status] || 0) + 1
    return counts
  }, {})

  return {
    summary: {
      revenue,
      paidRevenue,
      orders: orderRows.length,
      averageOrderValue,
      inventoryValue,
      lowStockCount: lowStockItems.length,
      repairs: repairRows.length,
      tradeIns: tradeInRows.length,
    },
    orderStatus: Object.entries(statusCounts).map(([status, count]) => ({ status, count })),
    paymentStatus: Object.entries(paymentCounts).map(([status, count]) => ({ status, count })),
    topProducts: Array.from(topProductsById.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 10),
    inventory: inventoryRows.map((item: any) => ({
      id: item.id,
      name: item.product?.name || 'Unknown product',
      sku: item.product?.sku || '',
      status: item.product?.status || '',
      quantity: Number(item.quantity || 0),
      minimumStock: Number(item.minimumStock || 0),
      maximumStock: item.maximumStock,
      warehouseLocation: item.warehouseLocation || '-',
      value: Number(item.quantity || 0) * Number(item.product?.costPrice || item.product?.price || 0),
    })),
    lowStockItems,
    repairsByStatus: Object.entries(repairCounts).map(([status, count]) => ({ status, count })),
    tradeInsByStatus: Object.entries(tradeInCounts).map(([status, count]) => ({ status, count })),
    orders: orderRows.map((order: any) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customer: `${order.customer?.firstName || ''} ${order.customer?.lastName || ''}`.trim() || order.customer?.email || 'Customer',
      email: order.customer?.email || '',
      total: Number(order.total || 0),
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      createdAt: order.createdAt,
    })),
  }
}
