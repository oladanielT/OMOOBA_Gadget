create or replace function public.promote_user_to_admin(
  target_email text,
  target_role text default 'ADMIN'
)
returns table (
  id text,
  email text,
  role text,
  status text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if target_role not in ('ADMIN', 'SUPER_ADMIN') then
    raise exception 'target_role must be ADMIN or SUPER_ADMIN';
  end if;

  return query
  update public."User"
  set
    "role" = target_role,
    "status" = 'ACTIVE',
    "emailVerified" = true,
    "updatedAt" = now()
  where lower("User"."email") = lower(target_email)
  returning
    "User"."id",
    "User"."email",
    "User"."role",
    "User"."status";

  if not found then
    raise exception 'No app user found with email %', target_email;
  end if;
end;
$$;

revoke all on function public.promote_user_to_admin(text, text) from public;
revoke all on function public.promote_user_to_admin(text, text) from anon;
revoke all on function public.promote_user_to_admin(text, text) from authenticated;

-- Run this manually in Supabase SQL Editor after the user has signed up once:
-- select * from public.promote_user_to_admin('admin@example.com', 'ADMIN');
--
-- Use SUPER_ADMIN instead if the account should have top-level admin access:
-- select * from public.promote_user_to_admin('admin@example.com', 'SUPER_ADMIN');
