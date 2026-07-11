create table if not exists public."PaymentMethod" (
  "id" text primary key default gen_random_uuid()::text,
  "code" text not null unique,
  "name" text not null,
  "description" text,
  "provider" text not null,
  "instructions" text,
  "requiresOnlinePayment" boolean not null default false,
  "status" text not null default 'ACTIVE' check ("status" in ('ACTIVE', 'INACTIVE')),
  "displayOrder" integer not null default 0,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

alter table public."Order"
  add column if not exists "paymentMethod" text not null default 'PAYSTACK';

insert into public."PaymentMethod"
  ("code", "name", "description", "provider", "instructions", "requiresOnlinePayment", "status", "displayOrder")
values
  ('PAYSTACK', 'Paystack', 'Card, bank transfer, USSD, and mobile money.', 'PAYSTACK', 'Complete payment securely in the Paystack window.', true, 'ACTIVE', 1),
  ('BANK_TRANSFER', 'Moniepoint / bank transfer', 'Manual or virtual-account payment confirmation.', 'MONIEPOINT', 'Place the order, then use the supplied order number as your transfer reference. The store will confirm payment before dispatch.', false, 'ACTIVE', 2),
  ('PAY_ON_PICKUP', 'Pay on pickup', 'Reserve items and complete payment in store.', 'PAY_ON_PICKUP', 'Bring your order number and complete payment when collecting your items.', false, 'ACTIVE', 3)
on conflict ("code") do nothing;

alter table public."PaymentMethod" enable row level security;
grant select on public."PaymentMethod" to anon, authenticated;
grant insert, update, delete on public."PaymentMethod" to authenticated;

drop policy if exists "Public reads active payment methods" on public."PaymentMethod";
drop policy if exists "Admins read all payment methods" on public."PaymentMethod";
drop policy if exists "Admins manage payment methods" on public."PaymentMethod";

create policy "Public reads active payment methods" on public."PaymentMethod"
for select to anon, authenticated using ("status" = 'ACTIVE');

create policy "Admins read all payment methods" on public."PaymentMethod"
for select to authenticated using (public.is_app_admin());

create policy "Admins manage payment methods" on public."PaymentMethod"
for all to authenticated using (public.is_app_admin()) with check (public.is_app_admin());

create index if not exists "PaymentMethod_status_displayOrder_idx"
  on public."PaymentMethod" ("status", "displayOrder");
