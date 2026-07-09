insert into "User" ("firstName", "lastName", "email", "passwordHash", "role", "status", "emailVerified")
values (
  'OMOOBA',
  'Admin',
  'admin@omooba.local',
  '$2b$10$Vrlg4vbFqzYKpgbX/4NZoe1IoktSi172DKUvikgUsdWsrofPGgPtO',
  'SUPER_ADMIN',
  'ACTIVE',
  true
)
on conflict ("email") do update set
  "role" = excluded."role",
  "status" = excluded."status",
  "emailVerified" = excluded."emailVerified";

insert into "Category" ("name", "slug", "description", "displayOrder", "status") values
  ('Smartphones', 'phones', 'Flagship and mid-range devices', 1, 'ACTIVE'),
  ('Laptops', 'laptops', 'Ultrabooks and workstations', 2, 'ACTIVE'),
  ('Tablets', 'tablets', 'Work and play on the go', 3, 'ACTIVE'),
  ('Audio', 'audio', 'Headphones and earbuds', 4, 'ACTIVE'),
  ('Wearables', 'wearables', 'Smartwatches and bands', 5, 'ACTIVE')
on conflict ("slug") do update set
  "name" = excluded."name",
  "description" = excluded."description",
  "displayOrder" = excluded."displayOrder",
  "status" = excluded."status";

insert into "Brand" ("name", "slug", "featured", "status") values
  ('Apple', 'apple', true, 'ACTIVE'),
  ('Samsung', 'samsung', true, 'ACTIVE'),
  ('Google', 'google', false, 'ACTIVE'),
  ('Sony', 'sony', false, 'ACTIVE'),
  ('Dell', 'dell', false, 'ACTIVE'),
  ('Microsoft', 'microsoft', false, 'ACTIVE')
on conflict ("slug") do update set
  "name" = excluded."name",
  "featured" = excluded."featured",
  "status" = excluded."status";

insert into "Product" (
  "name", "slug", "sku", "brandId", "categoryId", "description", "price", "costPrice", "condition", "featured", "newArrival", "studentDeal", "status"
) values
  (
    'iPhone 15 Pro Max',
    'omoba-titanium-pro-max',
    'OM-IP15PM',
    (select "id" from "Brand" where "slug" = 'apple'),
    (select "id" from "Category" where "slug" = 'phones'),
    'The most powerful iPhone yet, forged in aerospace-grade titanium.',
    1650000,
    1799000,
    'NEW',
    true,
    true,
    false,
    'ACTIVE'
  ),
  (
    'Galaxy S24 Ultra',
    'galaxy-ultra-obsidian',
    'SA-S24U',
    (select "id" from "Brand" where "slug" = 'samsung'),
    (select "id" from "Category" where "slug" = 'phones'),
    'A productivity and creativity flagship with S Pen and Galaxy AI tools.',
    1480000,
    1620000,
    'NEW',
    true,
    true,
    false,
    'ACTIVE'
  ),
  (
    'MacBook Pro 16"',
    'macbook-pro-16-space',
    'AP-MBP16',
    (select "id" from "Brand" where "slug" = 'apple'),
    (select "id" from "Category" where "slug" = 'laptops'),
    'A mobile powerhouse for creators and engineers with Liquid Retina XDR.',
    3250000,
    3499000,
    'NEW',
    true,
    false,
    true,
    'ACTIVE'
  ),
  (
    'Dell XPS 15',
    'xps-15-platinum',
    'DE-XPS15',
    (select "id" from "Brand" where "slug" = 'dell'),
    (select "id" from "Category" where "slug" = 'laptops'),
    'A premium OLED laptop balancing portability with real GPU muscle.',
    1980000,
    null,
    'NEW',
    false,
    false,
    true,
    'ACTIVE'
  ),
  (
    'Sony WH-1000XM5',
    'sony-wh-1000xm5',
    'SO-XM5',
    (select "id" from "Brand" where "slug" = 'sony'),
    (select "id" from "Category" where "slug" = 'audio'),
    'Wireless noise cancellation with warm, detailed sound for hours.',
    420000,
    480000,
    'NEW',
    false,
    false,
    false,
    'ACTIVE'
  )
on conflict ("slug") do update set
  "name" = excluded."name",
  "sku" = excluded."sku",
  "brandId" = excluded."brandId",
  "categoryId" = excluded."categoryId",
  "description" = excluded."description",
  "price" = excluded."price",
  "costPrice" = excluded."costPrice",
  "condition" = excluded."condition",
  "featured" = excluded."featured",
  "newArrival" = excluded."newArrival",
  "studentDeal" = excluded."studentDeal",
  "status" = excluded."status";

insert into "ProductImage" ("productId", "imageUrl", "thumbnail", "displayOrder", "altText")
select "id", image_url, true, 1, "name"
from (
  values
    ('omoba-titanium-pro-max', '/products/iphone-pro.png'),
    ('galaxy-ultra-obsidian', '/products/android-phone.png'),
    ('macbook-pro-16-space', '/products/laptop-pro.png'),
    ('xps-15-platinum', '/products/laptop-pro.png'),
    ('sony-wh-1000xm5', '/products/headphones.png')
) as seeded(slug, image_url)
join "Product" on "Product"."slug" = seeded.slug
where not exists (
  select 1 from "ProductImage"
  where "ProductImage"."productId" = "Product"."id"
    and "ProductImage"."imageUrl" = seeded.image_url
);

insert into "Inventory" ("productId", "quantity", "minimumStock", "warehouseLocation")
select "id", 20, 5, 'Main Store'
from "Product"
on conflict ("productId") do update set
  "quantity" = greatest("Inventory"."quantity", 20),
  "minimumStock" = excluded."minimumStock",
  "warehouseLocation" = excluded."warehouseLocation";

insert into "Banner" ("title", "subtitle", "imageUrl", "ctaText", "ctaLink", "priority", "status")
values
  ('Premium gadgets, delivered royally', 'Shop authentic phones, laptops and accessories with warranty-backed delivery across Nigeria.', '/hero-device.png', 'Shop now', '/shop', 1, 'PUBLISHED')
on conflict do nothing;
