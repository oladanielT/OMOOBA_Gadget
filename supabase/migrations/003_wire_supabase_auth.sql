create or replace function public.handle_omooba_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  metadata jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  fallback_name text := split_part(coalesce(new.email, 'customer@omooba.local'), '@', 1);
  first_name text := nullif(metadata ->> 'firstName', '');
  last_name text := nullif(metadata ->> 'lastName', '');
begin
  if first_name is null then
    first_name := nullif(metadata ->> 'first_name', '');
  end if;

  if first_name is null then
    first_name := nullif(split_part(coalesce(metadata ->> 'full_name', metadata ->> 'name', fallback_name), ' ', 1), '');
  end if;

  if last_name is null then
    last_name := nullif(metadata ->> 'last_name', '');
  end if;

  if last_name is null then
    last_name := nullif(trim(replace(coalesce(metadata ->> 'full_name', metadata ->> 'name', ''), coalesce(first_name, ''), '')), '');
  end if;

  insert into public."User" (
    "id",
    "firstName",
    "lastName",
    "email",
    "passwordHash",
    "avatar",
    "emailVerified"
  )
  values (
    new.id::text,
    coalesce(first_name, 'Customer'),
    coalesce(last_name, 'Account'),
    new.email,
    'supabase-auth',
    metadata ->> 'avatar_url',
    new.email_confirmed_at is not null
  )
  on conflict ("id") do update set
    "email" = excluded."email",
    "avatar" = coalesce(excluded."avatar", "User"."avatar"),
    "emailVerified" = excluded."emailVerified",
    "updatedAt" = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert or update of email, email_confirmed_at, raw_user_meta_data on auth.users
for each row execute function public.handle_omooba_auth_user();

insert into public."User" (
  "id",
  "firstName",
  "lastName",
  "email",
  "passwordHash",
  "avatar",
  "emailVerified"
)
select
  users.id::text,
  coalesce(
    nullif(users.raw_user_meta_data ->> 'firstName', ''),
    nullif(users.raw_user_meta_data ->> 'first_name', ''),
    nullif(split_part(coalesce(users.raw_user_meta_data ->> 'full_name', users.raw_user_meta_data ->> 'name', split_part(users.email, '@', 1)), ' ', 1), ''),
    'Customer'
  ),
  coalesce(
    nullif(users.raw_user_meta_data ->> 'lastName', ''),
    nullif(users.raw_user_meta_data ->> 'last_name', ''),
    'Account'
  ),
  users.email,
  'supabase-auth',
  users.raw_user_meta_data ->> 'avatar_url',
  users.email_confirmed_at is not null
from auth.users
where users.email is not null
on conflict ("id") do update set
  "email" = excluded."email",
  "avatar" = coalesce(excluded."avatar", "User"."avatar"),
  "emailVerified" = excluded."emailVerified",
  "updatedAt" = now();
