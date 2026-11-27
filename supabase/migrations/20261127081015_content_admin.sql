create type public.content_kind as enum (
  'philosopher',
  'idea',
  'work',
  'featured_quote'
);

create type public.content_version_status as enum (
  'draft',
  'published',
  'archived'
);

create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  kind public.content_kind not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (kind, slug)
);

create table public.content_versions (
  id uuid primary key default gen_random_uuid(),
  content_item_id uuid not null references public.content_items(id) on delete cascade,
  version_number integer not null check (version_number > 0),
  status public.content_version_status not null default 'draft',
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  edited_by uuid,
  created_at timestamptz not null default now(),
  unique (content_item_id, version_number)
);

create unique index content_versions_one_draft_per_item
  on public.content_versions (content_item_id)
  where status = 'draft';

create unique index content_versions_one_published_per_item
  on public.content_versions (content_item_id)
  where status = 'published';

create index content_versions_published_lookup
  on public.content_versions (content_item_id, version_number desc)
  where status = 'published';

alter table public.content_items enable row level security;
alter table public.content_versions enable row level security;

grant select on public.content_items to anon, authenticated;
grant insert, update, delete on public.content_items to authenticated;
grant select on public.content_versions to anon, authenticated;
grant insert, update, delete on public.content_versions to authenticated;

create policy "Public can read items with a published version"
  on public.content_items
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.content_versions published
      where published.content_item_id = id
        and published.status = 'published'
    )
    or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner'
  );

create policy "Owner can create content items"
  on public.content_items
  for insert
  to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner');

create policy "Owner can update content items"
  on public.content_items
  for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner');

create policy "Owner can delete content items"
  on public.content_items
  for delete
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner');

create policy "Public can read published versions and owners can read all versions"
  on public.content_versions
  for select
  to anon, authenticated
  using (
    status = 'published'
    or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner'
  );

create policy "Owner can create content versions"
  on public.content_versions
  for insert
  to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner');

create policy "Owner can update content versions"
  on public.content_versions
  for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner');

create policy "Owner can delete content versions"
  on public.content_versions
  for delete
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'owner');
