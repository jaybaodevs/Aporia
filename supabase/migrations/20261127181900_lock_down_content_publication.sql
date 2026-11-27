drop policy "Owner can create content versions" on public.content_versions;
create policy "Owner can create draft versions"
  on public.content_versions
  for insert
  to authenticated
  with check (
    (select public.is_content_owner())
    and status = 'draft'
  );

drop policy "Owner can update content versions" on public.content_versions;
create policy "Owner can update unpublished versions"
  on public.content_versions
  for update
  to authenticated
  using (
    (select public.is_content_owner())
    and status <> 'published'
  )
  with check (
    (select public.is_content_owner())
    and status <> 'published'
  );

create or replace function public.publish_content_version(
  p_version_id uuid,
  p_payload jsonb
)
returns public.content_versions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_version public.content_versions;
begin
  if not public.is_content_owner() then
    raise exception 'Owner access is required to publish content.' using errcode = '42501';
  end if;

  if jsonb_typeof(p_payload) is distinct from 'object' then
    raise exception 'Published payload must be a JSON object.' using errcode = '22023';
  end if;

  select version.*
    into v_version
    from public.content_versions as version
    where version.id = p_version_id
    for update;

  if v_version.id is null then
    raise exception 'Content version was not found.' using errcode = 'P0002';
  end if;

  if v_version.status = 'published' then
    return v_version;
  end if;

  if v_version.status <> 'draft' then
    raise exception 'Only a draft version can be published.' using errcode = '22023';
  end if;

  update public.content_versions
    set status = 'archived'
    where content_item_id = v_version.content_item_id
      and status = 'published';

  update public.content_versions
    set status = 'published',
        payload = p_payload
    where id = p_version_id
    returning * into v_version;

  update public.content_items
    set updated_at = now()
    where id = v_version.content_item_id;

  return v_version;
end;
$$;

revoke all on function public.publish_content_version(uuid, jsonb) from public, anon;
grant execute on function public.publish_content_version(uuid, jsonb) to authenticated;
