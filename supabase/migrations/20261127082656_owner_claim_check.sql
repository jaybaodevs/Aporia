create function public.is_content_owner()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner', false);
$$;

revoke all on function public.is_content_owner() from public, anon;
grant execute on function public.is_content_owner() to authenticated;
