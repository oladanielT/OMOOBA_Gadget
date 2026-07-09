alter table public."User" enable row level security;

grant select, insert, update on public."User" to authenticated;

drop policy if exists "Users can read own profile" on public."User";
drop policy if exists "Users can create own profile" on public."User";
drop policy if exists "Users can update own profile" on public."User";

create policy "Users can read own profile"
on public."User"
for select
to authenticated
using ("id" = auth.uid()::text);

create policy "Users can create own profile"
on public."User"
for insert
to authenticated
with check (
  "id" = auth.uid()::text
  and "email" = (auth.jwt() ->> 'email')
  and "role" = 'CUSTOMER'
  and "status" = 'ACTIVE'
);

create policy "Users can update own profile"
on public."User"
for update
to authenticated
using ("id" = auth.uid()::text)
with check (
  "id" = auth.uid()::text
  and "email" = (auth.jwt() ->> 'email')
  and "role" = 'CUSTOMER'
  and "status" = 'ACTIVE'
);
