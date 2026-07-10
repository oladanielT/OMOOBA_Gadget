create or replace function public.current_app_role()
returns text
language sql
security definer
set search_path = public
stable
as $$
  select "role"
  from public."User"
  where "id" = auth.uid()::text
    and "status" = 'ACTIVE'
  limit 1
$$;

create or replace function public.is_app_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(public.current_app_role() in ('ADMIN', 'SUPER_ADMIN'), false)
$$;

revoke all on function public.current_app_role() from public;
revoke all on function public.is_app_admin() from public;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.is_app_admin() to authenticated;

alter table public."Product" enable row level security;
alter table public."ProductImage" enable row level security;
alter table public."Inventory" enable row level security;
alter table public."Category" enable row level security;
alter table public."Brand" enable row level security;
alter table public."User" enable row level security;
alter table public."Order" enable row level security;
alter table public."OrderItem" enable row level security;
alter table public."Payment" enable row level security;
alter table public."RepairRequest" enable row level security;
alter table public."RepairImage" enable row level security;
alter table public."TradeInRequest" enable row level security;
alter table public."TradeInImage" enable row level security;
alter table public."Coupon" enable row level security;
alter table public."Banner" enable row level security;
alter table public."Review" enable row level security;
alter table public."ProductReview" enable row level security;
alter table public."MediaAsset" enable row level security;
alter table public."MediaLibrary" enable row level security;

grant select, insert, update, delete on public."Product" to authenticated;
grant select, insert, update, delete on public."ProductImage" to authenticated;
grant select, insert, update, delete on public."Inventory" to authenticated;
grant select, insert, update, delete on public."Category" to authenticated;
grant select, insert, update, delete on public."Brand" to authenticated;
grant select, update, delete on public."User" to authenticated;
grant select, update on public."Order" to authenticated;
grant select on public."OrderItem" to authenticated;
grant select on public."Payment" to authenticated;
grant select, update on public."RepairRequest" to authenticated;
grant select on public."RepairImage" to authenticated;
grant select, update on public."TradeInRequest" to authenticated;
grant select on public."TradeInImage" to authenticated;
grant select, insert, update, delete on public."Coupon" to authenticated;
grant select, insert, update, delete on public."Banner" to authenticated;
grant select, update, delete on public."Review" to authenticated;
grant select, update, delete on public."ProductReview" to authenticated;
grant select, insert, delete on public."MediaAsset" to authenticated;
grant select, insert, delete on public."MediaLibrary" to authenticated;

drop policy if exists "Admins manage products" on public."Product";
drop policy if exists "Admins manage product images" on public."ProductImage";
drop policy if exists "Admins manage inventory" on public."Inventory";
drop policy if exists "Admins manage categories" on public."Category";
drop policy if exists "Admins manage brands" on public."Brand";
drop policy if exists "Admins read users" on public."User";
drop policy if exists "Super admins manage users" on public."User";
drop policy if exists "Super admins delete users" on public."User";
drop policy if exists "Admins read orders" on public."Order";
drop policy if exists "Admins update orders" on public."Order";
drop policy if exists "Admins read order items" on public."OrderItem";
drop policy if exists "Admins read payments" on public."Payment";
drop policy if exists "Admins read repairs" on public."RepairRequest";
drop policy if exists "Admins update repairs" on public."RepairRequest";
drop policy if exists "Admins read repair images" on public."RepairImage";
drop policy if exists "Admins read trade-ins" on public."TradeInRequest";
drop policy if exists "Admins update trade-ins" on public."TradeInRequest";
drop policy if exists "Admins read trade-in images" on public."TradeInImage";
drop policy if exists "Admins manage coupons" on public."Coupon";
drop policy if exists "Admins manage banners" on public."Banner";
drop policy if exists "Admins manage reviews" on public."Review";
drop policy if exists "Admins manage product reviews" on public."ProductReview";
drop policy if exists "Admins manage media assets" on public."MediaAsset";
drop policy if exists "Admins manage media library" on public."MediaLibrary";

create policy "Admins manage products"
on public."Product"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Admins manage product images"
on public."ProductImage"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Admins manage inventory"
on public."Inventory"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Admins manage categories"
on public."Category"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Admins manage brands"
on public."Brand"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Admins read users"
on public."User"
for select
to authenticated
using (public.is_app_admin());

create policy "Super admins manage users"
on public."User"
for update
to authenticated
using (public.current_app_role() = 'SUPER_ADMIN')
with check (public.current_app_role() = 'SUPER_ADMIN');

create policy "Super admins delete users"
on public."User"
for delete
to authenticated
using (public.current_app_role() = 'SUPER_ADMIN');

create policy "Admins read orders"
on public."Order"
for select
to authenticated
using (public.is_app_admin());

create policy "Admins update orders"
on public."Order"
for update
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Admins read order items"
on public."OrderItem"
for select
to authenticated
using (public.is_app_admin());

create policy "Admins read payments"
on public."Payment"
for select
to authenticated
using (public.is_app_admin());

create policy "Admins read repairs"
on public."RepairRequest"
for select
to authenticated
using (public.is_app_admin());

create policy "Admins update repairs"
on public."RepairRequest"
for update
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Admins read repair images"
on public."RepairImage"
for select
to authenticated
using (public.is_app_admin());

create policy "Admins read trade-ins"
on public."TradeInRequest"
for select
to authenticated
using (public.is_app_admin());

create policy "Admins update trade-ins"
on public."TradeInRequest"
for update
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Admins read trade-in images"
on public."TradeInImage"
for select
to authenticated
using (public.is_app_admin());

create policy "Admins manage coupons"
on public."Coupon"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Admins manage banners"
on public."Banner"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Admins manage reviews"
on public."Review"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Admins manage product reviews"
on public."ProductReview"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Admins manage media assets"
on public."MediaAsset"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Admins manage media library"
on public."MediaLibrary"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

insert into storage.buckets ("id", "name", "public")
values ('media', 'media', true)
on conflict ("id") do update set "public" = excluded."public";

drop policy if exists "Admins upload media objects" on storage.objects;
drop policy if exists "Admins delete media objects" on storage.objects;
drop policy if exists "Public reads media objects" on storage.objects;

create policy "Admins upload media objects"
on storage.objects
for insert
to authenticated
with check ("bucket_id" = 'media' and public.is_app_admin());

create policy "Admins delete media objects"
on storage.objects
for delete
to authenticated
using ("bucket_id" = 'media' and public.is_app_admin());

create policy "Public reads media objects"
on storage.objects
for select
to public
using ("bucket_id" = 'media');
