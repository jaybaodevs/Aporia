begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into public.content_items (id, kind, slug)
values ('51000000-0000-4000-8000-000000000001', 'idea', 'unpublish-fixture');
insert into public.content_versions (id, content_item_id, version_number, status, payload)
values ('52000000-0000-4000-8000-000000000001', '51000000-0000-4000-8000-000000000001', 1, 'published', '{"title":"Unpublish fixture"}');

select set_config('request.jwt.claims', '{"sub":"20000000-0000-4000-8000-000000000002","role":"authenticated","app_metadata":{},"user_metadata":{"role":"owner"}}', true);
set local role authenticated;
select throws_ok($$select public.unpublish_content_version('52000000-0000-4000-8000-000000000001')$$, '42501', null, 'non-owner cannot unpublish');
reset role;

select set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","app_metadata":{"role":"owner"}}', true);
set local role authenticated;
select is((select status::text from public.unpublish_content_version('52000000-0000-4000-8000-000000000001')), 'archived', 'owner can unpublish');
select is((select payload->>'title' from public.content_versions where id = '52000000-0000-4000-8000-000000000001'), 'Unpublish fixture', 'archived snapshot is retained');
select throws_ok($$select public.unpublish_content_version('52000000-0000-4000-8000-000000000001')$$, '22023', null, 'cannot unpublish an archived version');
reset role;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
set local role anon;
select is((select count(*)::integer from public.content_items where id = '51000000-0000-4000-8000-000000000001'), 0, 'unpublished item is hidden from anonymous readers');
select is((select count(*)::integer from public.content_versions where id = '52000000-0000-4000-8000-000000000001'), 0, 'unpublished snapshot is hidden from anonymous readers');
reset role;
select * from finish();
rollback;
