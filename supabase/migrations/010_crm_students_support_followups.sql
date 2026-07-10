create table if not exists public."StudentProfile" (
  "id" text primary key default gen_random_uuid()::text,
  "customerId" text not null unique references public."User"("id") on delete cascade,
  "institutionName" text,
  "studentId" text,
  "verificationStatus" text not null default 'PENDING',
  "verifiedAt" timestamptz,
  "expiresAt" timestamptz,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists public."SupportTicket" (
  "id" text primary key default gen_random_uuid()::text,
  "ticketNumber" text not null unique default ('SUP-' || upper(substr(gen_random_uuid()::text, 1, 8))),
  "customerId" text not null references public."User"("id") on delete cascade,
  "subject" text not null,
  "message" text,
  "category" text not null default 'GENERAL',
  "priority" text not null default 'NORMAL',
  "status" text not null default 'OPEN',
  "assignedTo" text,
  "resolvedAt" timestamptz,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists public."CustomerFollowUp" (
  "id" text primary key default gen_random_uuid()::text,
  "customerId" text not null references public."User"("id") on delete cascade,
  "title" text not null,
  "note" text,
  "channel" text not null default 'CALL',
  "status" text not null default 'PENDING',
  "dueAt" timestamptz,
  "completedAt" timestamptz,
  "createdBy" text references public."User"("id") on delete set null,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create index if not exists "StudentProfile_customerId_idx" on public."StudentProfile"("customerId");
create index if not exists "StudentProfile_verificationStatus_idx" on public."StudentProfile"("verificationStatus");
create index if not exists "SupportTicket_customerId_idx" on public."SupportTicket"("customerId");
create index if not exists "SupportTicket_status_idx" on public."SupportTicket"("status");
create index if not exists "SupportTicket_priority_idx" on public."SupportTicket"("priority");
create index if not exists "CustomerFollowUp_customerId_idx" on public."CustomerFollowUp"("customerId");
create index if not exists "CustomerFollowUp_status_idx" on public."CustomerFollowUp"("status");
create index if not exists "CustomerFollowUp_dueAt_idx" on public."CustomerFollowUp"("dueAt");

alter table public."StudentProfile" enable row level security;
alter table public."SupportTicket" enable row level security;
alter table public."CustomerFollowUp" enable row level security;

grant select, insert, update, delete on public."StudentProfile" to authenticated;
grant select, insert, update, delete on public."SupportTicket" to authenticated;
grant select, insert, update, delete on public."CustomerFollowUp" to authenticated;

drop policy if exists "Admins manage student profiles" on public."StudentProfile";
drop policy if exists "Customers read own student profile" on public."StudentProfile";
drop policy if exists "Customers create own student profile" on public."StudentProfile";
drop policy if exists "Customers update own pending student profile" on public."StudentProfile";
drop policy if exists "Admins manage support tickets" on public."SupportTicket";
drop policy if exists "Customers read own support tickets" on public."SupportTicket";
drop policy if exists "Customers create own support tickets" on public."SupportTicket";
drop policy if exists "Admins manage customer follow ups" on public."CustomerFollowUp";

create policy "Admins manage student profiles"
on public."StudentProfile"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Customers read own student profile"
on public."StudentProfile"
for select
to authenticated
using ("customerId" = auth.uid()::text);

create policy "Customers create own student profile"
on public."StudentProfile"
for insert
to authenticated
with check ("customerId" = auth.uid()::text);

create policy "Customers update own pending student profile"
on public."StudentProfile"
for update
to authenticated
using ("customerId" = auth.uid()::text and "verificationStatus" = 'PENDING')
with check ("customerId" = auth.uid()::text);

create policy "Admins manage support tickets"
on public."SupportTicket"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

create policy "Customers read own support tickets"
on public."SupportTicket"
for select
to authenticated
using ("customerId" = auth.uid()::text);

create policy "Customers create own support tickets"
on public."SupportTicket"
for insert
to authenticated
with check ("customerId" = auth.uid()::text);

create policy "Admins manage customer follow ups"
on public."CustomerFollowUp"
for all
to authenticated
using (public.is_app_admin())
with check (public.is_app_admin());

notify pgrst, 'reload schema';
