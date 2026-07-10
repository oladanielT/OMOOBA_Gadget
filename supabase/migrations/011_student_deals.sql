create table if not exists public."StudentDeal" (
  "id" text primary key default gen_random_uuid()::text,
  "title" text not null,
  "slug" text not null unique,
  "description" text,
  "discountType" text not null default 'PERCENTAGE',
  "discountValue" numeric(12,2) not null default 0,
  "eligibility" text not null default 'VERIFIED_STUDENTS',
  "productId" text references public."Product"("id") on delete set null,
  "categoryId" text references public."Category"("id") on delete set null,
  "validFrom" timestamptz not null default now(),
  "validTo" timestamptz,
  "status" text not null default 'ACTIVE',
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  constraint "StudentDeal_discountType_check" check ("discountType" in ('PERCENTAGE', 'FIXED', 'PRICE_OVERRIDE')),
  constraint "StudentDeal_status_check" check ("status" in ('DRAFT', 'ACTIVE', 'PAUSED', 'EXPIRED')),
  constraint "StudentDeal_discountValue_check" check ("discountValue" >= 0)
);

create index if not exists "StudentDeal_status_idx" on public."StudentDeal"("status");
create index if not exists "StudentDeal_productId_idx" on public."StudentDeal"("productId");
create index if not exists "StudentDeal_categoryId_idx" on public."StudentDeal"("categoryId");
create index if not exists "StudentDeal_validity_idx" on public."StudentDeal"("validFrom", "validTo");

alter table public."StudentDeal" enable row level security;

grant select on public."StudentDeal" to anon;
grant select, insert, update, delete on public."StudentDeal" to authenticated;

drop policy if exists "Public reads active student deals" on public."StudentDeal";
drop policy if exists "Admins manage student deals" on public."StudentDeal";

create policy "Public reads active student deals"
on public."StudentDeal"
for select
to anon, authenticated
using (
  "status" = 'ACTIVE'
  and "validFrom" <= now()
  and ("validTo" is null or "validTo" >= now())
);

create policy "Admins manage student deals"
on public."StudentDeal"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

notify pgrst, 'reload schema';
