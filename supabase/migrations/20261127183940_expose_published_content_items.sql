drop policy "Public can read items with a published version" on public.content_items;

create policy "Public can read items with a published version"
  on public.content_items
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.content_versions as published
      where published.content_item_id = content_items.id
        and published.status = 'published'
    )
    or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner'
  );
