-- Update the auth trigger function to sync lastLogin
create or replace function public.handle_omooba_auth_user()
returns trigger
security definer
set search_path = public
language plpgsql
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
    "emailVerified",
    "lastLogin"
  )
  values (
    new.id::text,
    coalesce(first_name, 'Customer'),
    coalesce(last_name, 'Account'),
    new.email,
    'supabase-auth',
    metadata ->> 'avatar_url',
    new.email_confirmed_at is not null,
    new.last_sign_in_at
  )
  on conflict ("id") do update set
    "email" = excluded."email",
    "avatar" = coalesce(excluded."avatar", "User"."avatar"),
    "emailVerified" = excluded."emailVerified",
    "lastLogin" = excluded."lastLogin",
    "updatedAt" = now();

  return new;
end;
$$;

-- Drop the old trigger if it exists
drop trigger if exists on_auth_user_created on auth.users;

-- Create the new trigger listening to last_sign_in_at changes as well
create trigger on_auth_user_created
after insert or update of email, email_confirmed_at, raw_user_meta_data, last_sign_in_at on auth.users
for each row execute function public.handle_omooba_auth_user();

-- Backfill existing users
update public."User" u
set "lastLogin" = au.last_sign_in_at
from auth.users au
where u.id = au.id::text
  and u."lastLogin" is null
  and au.last_sign_in_at is not null;
