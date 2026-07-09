create extension if not exists "pgcrypto";

create table if not exists "User" (
  "id" text primary key default gen_random_uuid()::text,
  "firstName" text not null,
  "lastName" text not null,
  "email" text not null unique,
  "phone" text unique,
  "passwordHash" text not null,
  "avatar" text,
  "role" text not null default 'CUSTOMER',
  "status" text not null default 'ACTIVE',
  "emailVerified" boolean not null default false,
  "lastLogin" timestamptz,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  "deletedAt" timestamptz
);

create table if not exists "Address" (
  "id" text primary key default gen_random_uuid()::text,
  "userId" text not null references "User"("id") on delete cascade,
  "isDefault" boolean not null default false,
  "streetAddress" text not null,
  "city" text not null,
  "state" text not null,
  "country" text not null default 'Nigeria',
  "postalCode" text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists "Category" (
  "id" text primary key default gen_random_uuid()::text,
  "name" text not null,
  "slug" text not null unique,
  "icon" text,
  "bannerImage" text,
  "description" text,
  "parentCategoryId" text references "Category"("id"),
  "displayOrder" integer not null default 0,
  "status" text not null default 'ACTIVE'
);

create table if not exists "Brand" (
  "id" text primary key default gen_random_uuid()::text,
  "name" text not null,
  "slug" text not null unique,
  "logo" text,
  "banner" text,
  "description" text,
  "featured" boolean not null default false,
  "status" text not null default 'ACTIVE'
);

create table if not exists "Product" (
  "id" text primary key default gen_random_uuid()::text,
  "name" text not null,
  "slug" text not null unique,
  "sku" text not null unique,
  "brandId" text not null references "Brand"("id"),
  "categoryId" text not null references "Category"("id"),
  "description" text not null,
  "price" numeric(12,2) not null,
  "discountPrice" numeric(12,2),
  "costPrice" numeric(12,2),
  "warranty" text,
  "condition" text not null default 'NEW',
  "featured" boolean not null default false,
  "newArrival" boolean not null default false,
  "studentDeal" boolean not null default false,
  "flashSale" boolean not null default false,
  "status" text not null default 'ACTIVE',
  "seoTitle" text,
  "seoDescription" text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists "ProductImage" (
  "id" text primary key default gen_random_uuid()::text,
  "productId" text not null references "Product"("id") on delete cascade,
  "imageUrl" text not null,
  "thumbnail" boolean not null default false,
  "displayOrder" integer not null default 0,
  "altText" text,
  "createdAt" timestamptz not null default now()
);

create table if not exists "Inventory" (
  "id" text primary key default gen_random_uuid()::text,
  "productId" text not null unique references "Product"("id") on delete cascade,
  "quantity" integer not null default 0,
  "minimumStock" integer not null default 5,
  "maximumStock" integer,
  "warehouseLocation" text,
  "lastUpdated" timestamptz not null default now()
);

create table if not exists "Order" (
  "id" text primary key default gen_random_uuid()::text,
  "orderNumber" text not null unique,
  "customerId" text not null references "User"("id"),
  "subtotal" numeric(12,2) not null,
  "discount" numeric(12,2) not null default 0,
  "deliveryFee" numeric(12,2) not null default 0,
  "tax" numeric(12,2) not null default 0,
  "total" numeric(12,2) not null,
  "paymentStatus" text not null default 'PENDING',
  "orderStatus" text not null default 'PENDING',
  "deliveryAddress" text not null,
  "trackingNumber" text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists "OrderItem" (
  "id" text primary key default gen_random_uuid()::text,
  "orderId" text not null references "Order"("id") on delete cascade,
  "productId" text not null references "Product"("id"),
  "quantity" integer not null,
  "unitPrice" numeric(12,2) not null,
  "discount" numeric(12,2) not null default 0,
  "subtotal" numeric(12,2) not null
);

create table if not exists "Payment" (
  "id" text primary key default gen_random_uuid()::text,
  "orderId" text not null references "Order"("id"),
  "customerId" text not null,
  "reference" text not null unique,
  "provider" text not null default 'PAYSTACK',
  "amount" numeric(12,2) not null,
  "currency" text not null default 'NGN',
  "status" text not null default 'PENDING',
  "paidAt" timestamptz,
  "verified" boolean not null default false,
  "createdAt" timestamptz not null default now()
);

create table if not exists "Cart" (
  "id" text primary key default gen_random_uuid()::text,
  "customerId" text not null unique references "User"("id") on delete cascade,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists "CartItem" (
  "id" text primary key default gen_random_uuid()::text,
  "cartId" text not null references "Cart"("id") on delete cascade,
  "productId" text not null references "Product"("id") on delete cascade,
  "quantity" integer not null default 1,
  "addedAt" timestamptz not null default now(),
  unique ("cartId", "productId")
);

create table if not exists "Wishlist" (
  "id" text primary key default gen_random_uuid()::text,
  "customerId" text not null unique references "User"("id") on delete cascade,
  "createdAt" timestamptz not null default now()
);

create table if not exists "WishlistItem" (
  "id" text primary key default gen_random_uuid()::text,
  "wishlistId" text not null references "Wishlist"("id") on delete cascade,
  "productId" text not null references "Product"("id") on delete cascade,
  "addedAt" timestamptz not null default now(),
  unique ("wishlistId", "productId")
);

create table if not exists "ProductReview" (
  "id" text primary key default gen_random_uuid()::text,
  "productId" text not null references "Product"("id") on delete cascade,
  "customerId" text not null references "User"("id"),
  "rating" integer not null check ("rating" between 1 and 5),
  "title" text,
  "comment" text not null,
  "verifiedPurchase" boolean not null default false,
  "status" text not null default 'PENDING',
  "createdAt" timestamptz not null default now()
);

create table if not exists "RepairRequest" (
  "id" text primary key default gen_random_uuid()::text,
  "ticketNumber" text not null unique,
  "customerId" text not null references "User"("id"),
  "deviceBrand" text not null,
  "deviceModel" text not null,
  "problemDescription" text not null,
  "preferredDate" timestamptz,
  "preferredTime" text,
  "assignedTechnician" text,
  "status" text not null default 'SUBMITTED',
  "estimatedCost" numeric(12,2),
  "completedAt" timestamptz,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists "RepairImage" (
  "id" text primary key default gen_random_uuid()::text,
  "repairRequestId" text not null references "RepairRequest"("id") on delete cascade,
  "imageUrl" text not null,
  "uploadedAt" timestamptz not null default now()
);

create table if not exists "TradeInRequest" (
  "id" text primary key default gen_random_uuid()::text,
  "customerId" text not null references "User"("id"),
  "deviceName" text not null,
  "condition" text not null,
  "estimatedValue" numeric(12,2),
  "status" text not null default 'SUBMITTED',
  "submittedAt" timestamptz not null default now()
);

create table if not exists "TradeInImage" (
  "id" text primary key default gen_random_uuid()::text,
  "tradeInRequestId" text not null references "TradeInRequest"("id") on delete cascade,
  "imageUrl" text not null,
  "uploadedAt" timestamptz not null default now()
);

create table if not exists "Notification" (
  "id" text primary key default gen_random_uuid()::text,
  "userId" text not null references "User"("id") on delete cascade,
  "title" text not null,
  "message" text not null,
  "type" text not null,
  "read" boolean not null default false,
  "createdAt" timestamptz not null default now()
);

create table if not exists "Enquiries" (
  "id" text primary key default gen_random_uuid()::text,
  "name" text not null,
  "email" text not null,
  "phone" text,
  "subject" text not null,
  "message" text not null,
  "status" text not null default 'OPEN',
  "createdAt" timestamptz not null default now()
);

create table if not exists "MediaLibrary" (
  "id" text primary key default gen_random_uuid()::text,
  "filename" text not null,
  "url" text not null,
  "type" text not null,
  "folder" text,
  "size" integer not null,
  "uploadedBy" text,
  "createdAt" timestamptz not null default now()
);

create table if not exists "Banner" (
  "id" text primary key default gen_random_uuid()::text,
  "title" text,
  "subtitle" text,
  "imageUrl" text not null,
  "ctaText" text,
  "ctaLink" text,
  "priority" integer not null default 0,
  "status" text not null default 'DRAFT',
  "startDate" timestamptz,
  "endDate" timestamptz,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists "Coupon" (
  "id" text primary key default gen_random_uuid()::text,
  "code" text not null unique,
  "discountType" text not null,
  "discountValue" numeric(12,2) not null,
  "minOrderValue" numeric(12,2),
  "maxUsage" integer,
  "usedCount" integer not null default 0,
  "validFrom" timestamptz not null,
  "validTo" timestamptz not null,
  "status" text not null default 'ACTIVE',
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists "Review" (
  "id" text primary key default gen_random_uuid()::text,
  "productId" text not null references "Product"("id"),
  "userId" text not null references "User"("id"),
  "rating" integer not null check ("rating" between 1 and 5),
  "comment" text,
  "status" text not null default 'PENDING',
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists "MediaAsset" (
  "id" text primary key default gen_random_uuid()::text,
  "filename" text not null,
  "url" text not null,
  "mimetype" text not null,
  "size" integer not null,
  "createdAt" timestamptz not null default now()
);

create index if not exists "Product_categoryId_idx" on "Product"("categoryId");
create index if not exists "Product_brandId_idx" on "Product"("brandId");
create index if not exists "Product_status_idx" on "Product"("status");
create index if not exists "Order_customerId_idx" on "Order"("customerId");
create index if not exists "Order_paymentStatus_idx" on "Order"("paymentStatus");
create index if not exists "RepairRequest_customerId_idx" on "RepairRequest"("customerId");
create index if not exists "TradeInRequest_customerId_idx" on "TradeInRequest"("customerId");
create index if not exists "ProductReview_productId_idx" on "ProductReview"("productId");
