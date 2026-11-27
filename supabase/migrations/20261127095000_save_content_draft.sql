create function public.save_content_draft(
  p_kind public.content_kind,
  p_slug text,
  p_payload jsonb,
  p_item_id uuid default null
)
returns public.content_versions
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_item_id uuid;
  v_version_number integer;
  v_version public.content_versions;
begin
  if not public.is_content_owner() then
    raise exception 'Owner access is required to save content.' using errcode = '42501';
  end if;

  if jsonb_typeof(p_payload) is distinct from 'object' then
    raise exception 'Content payload must be a JSON object.' using errcode = '22023';
  end if;

  if p_item_id is null then
    insert into public.content_items (kind, slug)
    values (p_kind, p_slug)
    returning id into v_item_id;
  else
    select item.id
      into v_item_id
      from public.content_items as item
      where item.id = p_item_id
        and item.kind = p_kind
        and item.slug = p_slug
      for update;

    if v_item_id is null then
      raise exception 'Content item was not found or its identity changed.' using errcode = 'P0002';
    end if;

    update public.content_items
      set updated_at = now()
      where id = v_item_id;
  end if;

  select coalesce(max(version.version_number), 0) + 1
    into v_version_number
    from public.content_versions as version
    where version.content_item_id = v_item_id;

  update public.content_versions
    set status = 'archived'
    where content_item_id = v_item_id
      and status = 'draft';

  insert into public.content_versions (
    content_item_id,
    version_number,
    status,
    payload,
    edited_by
  )
  values (
    v_item_id,
    v_version_number,
    'draft',
    p_payload,
    (select auth.uid())
  )
  returning * into v_version;

  return v_version;
end;
$$;

revoke all on function public.save_content_draft(public.content_kind, text, jsonb, uuid) from public, anon;
grant execute on function public.save_content_draft(public.content_kind, text, jsonb, uuid) to authenticated;
