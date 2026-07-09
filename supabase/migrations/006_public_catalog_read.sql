alter table public."Product" enable row level security;
alter table public."Brand" enable row level security;
alter table public."Category" enable row level security;
alter table public."ProductImage" enable row level security;
alter table public."ProductReview" enable row level security;

grant select on public."Product" to anon, authenticated;
grant select on public."Brand" to anon, authenticated;
grant select on public."Category" to anon, authenticated;
grant select on public."ProductImage" to anon, authenticated;
grant select on public."ProductReview" to anon, authenticated;

drop policy if exists "Anyone can read active products" on public."Product";
drop policy if exists "Anyone can read active brands" on public."Brand";
drop policy if exists "Anyone can read active categories" on public."Category";
drop policy if exists "Anyone can read active product images" on public."ProductImage";
drop policy if exists "Anyone can read published product reviews" on public."ProductReview";

create policy "Anyone can read active products"
on public."Product"
for select
to anon, authenticated
using ("status" = 'ACTIVE');

create policy "Anyone can read active brands"
on public."Brand"
for select
to anon, authenticated
using ("status" = 'ACTIVE');

create policy "Anyone can read active categories"
on public."Category"
for select
to anon, authenticated
using ("status" = 'ACTIVE');

create policy "Anyone can read active product images"
on public."ProductImage"
for select
to anon, authenticated
using (
  exists (
    select 1
    from public."Product"
    where "Product"."id" = "ProductImage"."productId"
      and "Product"."status" = 'ACTIVE'
  )
);

create policy "Anyone can read published product reviews"
on public."ProductReview"
for select
to anon, authenticated
using (
  "status" = 'APPROVED'
  and exists (
    select 1
    from public."Product"
    where "Product"."id" = "ProductReview"."productId"
      and "Product"."status" = 'ACTIVE'
  )
);
