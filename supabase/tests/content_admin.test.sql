begin;

create extension if not exists pgtap with schema extensions;
select plan(15);

insert into public.content_items (kind, slug)
values ('idea', 'published-visibility-test');
create temporary table published_item as
select id from public.content_items where slug = 'published-visibility-test';
insert into public.content_versions (content_item_id, version_number, status, payload)
select id, 1, 'published', '{"title":"Public record"}'::jsonb from published_item;
select throws_ok(
  $$insert into public.content_items (kind, slug) values ('idea', 'published-visibility-test')$$,
  '23505',
  null,
  'content_slugs_are_unique_per_kind'
);

set local role anon;
select results_eq(
  'select slug from public.content_items where slug = ''published-visibility-test'' order by slug',
  $$values ('published-visibility-test'::text)$$,
  'anonymous_can_read_items_with_published_versions'
);
select results_eq(
  'select version.status::text from public.content_versions as version join public.content_items as item on item.id = version.content_item_id where item.slug = ''published-visibility-test'' order by version.version_number',
  $$values ('published'::text)$$,
  'anonymous_can_read_only_published_versions'
);
select throws_ok(
  $$insert into public.content_items (kind, slug) values ('idea', 'anonymous-write')$$,
  '42501',
  null,
  'anonymous_cannot_write_content'
);
reset role;

select set_config(
  'request.jwt.claims',
  '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","app_metadata":{"role":"owner"}}',
  true
);
set local role authenticated;
insert into public.content_items (kind, slug)
values ('idea', 'owner-draft-test');
create temporary table owner_draft_item as
select id from public.content_items where slug = 'owner-draft-test';
insert into public.content_versions (content_item_id, version_number, status, payload)
select id, 1, 'draft', '{"title":"First draft"}'::jsonb from owner_draft_item;
select throws_ok(
  $$insert into public.content_versions (content_item_id, version_number, status, payload)
    select id, 2, 'draft', '{"title":"Duplicate draft"}'::jsonb from owner_draft_item$$,
  '23505',
  null,
  'content_item_has_at_most_one_active_draft'
);
update public.content_versions
set payload = '{"title":"Updated draft"}'::jsonb
where content_item_id = (select id from owner_draft_item);
select is(
  (select payload->>'title' from public.content_versions where content_item_id = (select id from owner_draft_item)),
  'Updated draft',
  'owner_can_create_and_update_drafts'
);
select is(public.is_content_owner(), true, 'owner_claim_is_recognized');
reset role;

select set_config(
  'request.jwt.claims',
  '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","app_metadata":{"role":"owner"}}',
  true
);
set local role authenticated;
insert into public.content_items (kind, slug)
values ('idea', 'owner-publish-test');
create temporary table owner_publish_item as
select id from public.content_items where slug = 'owner-publish-test';
insert into public.content_versions (content_item_id, version_number, status, payload)
select id, 1, 'draft', '{"title":"Publish test"}'::jsonb from owner_publish_item;
reset role;

select set_config(
  'request.jwt.claims',
  '{"sub":"20000000-0000-4000-8000-000000000002","role":"authenticated","app_metadata":{},"user_metadata":{"role":"owner"}}',
  true
);
set local role authenticated;
select is(public.is_content_owner(), false, 'editable_user_metadata_does_not_grant_owner_access');
select throws_ok(
  $$select * from public.publish_content_version(
    (select id from public.content_versions where content_item_id = (select id from owner_publish_item) and status = 'draft'),
    '{"title":"Non-owner publication"}'::jsonb
  )$$,
  '42501', null, 'only_owner_can_publish_content'
);
update public.content_versions
set status = 'published'
where content_item_id = (select id from owner_publish_item);
reset role;
select is(
  (select status::text from public.content_versions where content_item_id = (select id from owner_publish_item)),
  'draft',
  'only_owner_can_publish_content'
);
reset role;

select set_config(
  'request.jwt.claims',
  '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","app_metadata":{"role":"owner"}}',
  true
);
set local role authenticated;
select is(
  (select status::text from public.publish_content_version(
    (select id from public.content_versions where content_item_id = (select id from owner_publish_item) and status = 'draft'),
    '{"title":"Published safely"}'::jsonb
  )),
  'published',
  'owner_can_publish_draft_version'
);
select is(
  (select id from public.publish_content_version(
    (select id from public.content_versions where content_item_id = (select id from owner_publish_item) and status = 'published'),
    '{"title":"Published safely"}'::jsonb
  )),
  (select id from public.content_versions where content_item_id = (select id from owner_publish_item) and status = 'published'),
  'repeat_publish_is_idempotent'
);
select is(
  (select count(*)::integer from public.content_versions where content_item_id = (select id from owner_publish_item) and status = 'published'),
  1,
  'publish_rpc_keeps_one_active_published_version'
);
insert into public.content_items (kind, slug) values ('idea', 'owner-direct-publish-test');
create temporary table owner_direct_publish_item as
select id from public.content_items where slug = 'owner-direct-publish-test';
insert into public.content_versions (content_item_id, version_number, status, payload)
select id, 1, 'draft', '{"title":"Protected draft"}'::jsonb from owner_direct_publish_item;
insert into public.content_items (kind, slug) values ('idea', 'owner-direct-insert-test');
create temporary table owner_direct_insert_item as
select id from public.content_items where slug = 'owner-direct-insert-test';
select throws_ok(
  $$insert into public.content_versions (content_item_id, version_number, status, payload)
    select id, 1, 'published', '{"title":"Direct insert"}'::jsonb from owner_direct_insert_item$$,
  '42501', null, 'owner_cannot_insert_published_version_directly'
);
select throws_ok(
  $$update public.content_versions set status = 'published' where content_item_id = (select id from owner_direct_publish_item)$$,
  '42501', null, 'owner_cannot_bypass_publication_function_with_update'
);
reset role;

select * from finish();
rollback;
