create table if not exists public."DeliveryMethod" (
  "id" text primary key default gen_random_uuid()::text,
  "code" text not null unique,
  "name" text not null,
  "description" text,
  "fee" numeric(12,2) not null default 0 check ("fee" >= 0),
  "estimatedDelivery" text,
  "status" text not null default 'ACTIVE' check ("status" in ('ACTIVE', 'INACTIVE')),
  "displayOrder" integer not null default 0,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

alter table public."Order"
  add column if not exists "deliveryMethod" text not null default 'HOME_DELIVERY';

insert into public."DeliveryMethod"
  ("code", "name", "description", "fee", "estimatedDelivery", "status", "displayOrder")
values
  ('STORE_PICKUP', 'Store Pickup', 'Pick up from our store', 0, 'Ready for pickup after confirmation', 'ACTIVE', 1),
  ('HOME_DELIVERY', 'Home Delivery', 'Standard doorstep delivery', 2500, '3-5 business days', 'ACTIVE', 2),
  ('EXPRESS_DELIVERY', 'Express Delivery', 'Priority doorstep delivery', 5000, 'Next business day', 'ACTIVE', 3),
  ('INSURED_DELIVERY', 'Insured Delivery', 'Fully insured priority shipping', 10000, '1-3 business days', 'ACTIVE', 4)
on conflict ("code") do nothing;

alter table public."DeliveryMethod" enable row level security;

grant select on public."DeliveryMethod" to anon, authenticated;
grant insert, update, delete on public."DeliveryMethod" to authenticated;

drop policy if exists "Public reads active delivery methods" on public."DeliveryMethod";
drop policy if exists "Admins read all delivery methods" on public."DeliveryMethod";
drop policy if exists "Admins manage delivery methods" on public."DeliveryMethod";

create policy "Public reads active delivery methods"
on public."DeliveryMethod"
for select
to anon, authenticated
using ("status" = 'ACTIVE');

create policy "Admins read all delivery methods"
on public."DeliveryMethod"
for select
to authenticated
using (public.is_app_admin());

create policy "Admins manage delivery methods"
on public."DeliveryMethod"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create index if not exists "DeliveryMethod_status_displayOrder_idx"
  on public."DeliveryMethod" ("status", "displayOrder");
