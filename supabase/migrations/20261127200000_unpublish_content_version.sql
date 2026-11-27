create function public.unpublish_content_version(p_version_id uuid)
returns public.content_versions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_version public.content_versions;
begin
  -- ASVS 8.2.1 and 8.3.1: enforce owner authorization at the trusted database layer.
  if not public.is_content_owner() then
    raise exception 'Owner access is required to unpublish content.' using errcode = '42501';
  end if;

  select version.* into v_version
    from public.content_versions as version
    where version.id = p_version_id
    for update;
  if v_version.id is null then
    raise exception 'Content version was not found.' using errcode = 'P0002';
  end if;
  if v_version.status <> 'published' then
    raise exception 'Only a published version can be unpublished.' using errcode = '22023';
  end if;

  -- ASVS 2.3.3: archive the snapshot and update its item in one transaction.
  update public.content_versions set status = 'archived'
    where id = p_version_id returning * into v_version;
  update public.content_items set updated_at = now() where id = v_version.content_item_id;
  return v_version;
end;
$$;

revoke all on function public.unpublish_content_version(uuid) from public, anon;
grant execute on function public.unpublish_content_version(uuid) to authenticated;
