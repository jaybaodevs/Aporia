begin;

create extension if not exists pgtap with schema extensions;
select plan(5);

select set_config(
  'request.jwt.claims',
  '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","app_metadata":{"role":"owner"}}',
  true
);
set local role authenticated;

select is((public.save_content_draft(
  'idea',
  'draft-rpc-test',
  '{"title":"First draft"}'::jsonb,
  null
)).version_number, 1, 'first_save_creates_version_one');

select is((public.save_content_draft(
  'idea',
  'draft-rpc-test',
  '{"title":"Second draft"}'::jsonb,
  (select id from public.content_items where slug = 'draft-rpc-test')
)).version_number, 2, 'resave_increments_the_version_number');

select results_eq(
  $$select version_number, status::text, payload->>'title'
    from public.content_versions
    where content_item_id = (select id from public.content_items where slug = 'draft-rpc-test')
    order by version_number$$,
  $$values (1, 'archived'::text, 'First draft'::text), (2, 'draft'::text, 'Second draft'::text)$$,
  'saving_a_draft_creates_an_archived_snapshot_and_one_active_draft'
);
select is(
  (select count(*)::integer from public.content_versions
   where content_item_id = (select id from public.content_items where slug = 'draft-rpc-test')
     and status = 'draft'),
  1,
  'saving_a_draft_keeps_exactly_one_active_draft'
);
reset role;

select set_config(
  'request.jwt.claims',
  '{"sub":"20000000-0000-4000-8000-000000000002","role":"authenticated","app_metadata":{},"user_metadata":{"role":"owner"}}',
  true
);
set local role authenticated;
select throws_ok(
  $$select public.save_content_draft('idea', 'spoofed-draft', '{"title":"No"}'::jsonb, null)$$,
  '42501',
  null,
  'non_owner_cannot_save_draft_through_rpc'
);
reset role;

select * from finish();
rollback;
