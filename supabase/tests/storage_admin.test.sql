begin;

create extension if not exists pgtap with schema extensions;
select plan(7);

insert into storage.objects (bucket_id, name, metadata)
values ('content-published', 'published-fixture/cover.jpg', '{"mimetype":"image/jpeg"}'::jsonb);

set local role anon;
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('content-drafts', 'drafts/20000000-0000-4000-8000-000000000002/blocked.jpg')$$,
  '42501',
  null,
  'anonymous_cannot_upload_draft_media'
);
reset role;

select set_config(
  'request.jwt.claims',
  '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","app_metadata":{"role":"owner"}}',
  true
);
set local role authenticated;
select lives_ok(
  $$insert into storage.objects (bucket_id, name, owner_id, metadata)
    values ('content-drafts', 'drafts/10000000-0000-4000-8000-000000000001/test.jpg', '10000000-0000-4000-8000-000000000001', '{"mimetype":"image/jpeg"}'::jsonb)$$,
  'owner_can_upload_draft_media'
);
select is(
  (select count(*)::integer from storage.objects where bucket_id = 'content-drafts' and name = 'drafts/10000000-0000-4000-8000-000000000001/test.jpg'),
  1,
  'owner_can_read_own_draft_media'
);
reset role;

select set_config(
  'request.jwt.claims',
  '{"sub":"20000000-0000-4000-8000-000000000002","role":"authenticated","app_metadata":{},"user_metadata":{"role":"owner"}}',
  true
);
set local role authenticated;
select throws_ok(
  $$insert into storage.objects (bucket_id, name, owner_id) values ('content-drafts', 'drafts/20000000-0000-4000-8000-000000000002/spoof.jpg', '20000000-0000-4000-8000-000000000002')$$,
  '42501',
  null,
  'non_owner_cannot_upload_draft_media'
);
reset role;

set local role anon;
select is(
  (select count(*)::integer from storage.objects where bucket_id = 'content-drafts'),
  0,
  'anonymous_cannot_read_draft_media'
);
select is(
  (select count(*)::integer from storage.objects where bucket_id = 'content-published' and name = 'published-fixture/cover.jpg'),
  1,
  'anonymous_can_read_published_media'
);
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('content-published', 'blocked/cover.jpg')$$,
  '42501',
  null,
  'anonymous_cannot_upload_published_media'
);
reset role;

select * from finish();
rollback;
