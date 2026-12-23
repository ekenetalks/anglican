-- Paste into the SQL Editor and Run. It cleans up after itself.
-- If any rule is broken you get an error and nothing is saved.
do $$
declare n int; blocked boolean;
begin
  insert into public.posts (title, slug, published) values
    ('test public', 'zz-test-public', true), ('test draft', 'zz-test-draft', false);

  set local role anon;
  select count(*) into n from public.posts where slug like 'zz-test-%';
  if n <> 1 then raise exception 'FAIL: visitor sees % test posts, expected 1', n; end if;

  blocked := false;
  begin insert into public.posts (title, slug) values ('x', 'zz-test-hack');
  exception when insufficient_privilege then blocked := true; end;
  if not blocked then raise exception 'FAIL: visitor can write posts'; end if;

  blocked := false;
  begin perform 1 from public.contact_messages;
  exception when insufficient_privilege then blocked := true; end;
  if not blocked then raise exception 'FAIL: visitor can read messages'; end if;

  -- A signed-in account that is NOT approved staff
  reset role;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  set local role authenticated;
  blocked := false;
  begin insert into public.posts (title, slug) values ('x', 'zz-test-hack');
  exception when insufficient_privilege then blocked := true; end;
  if not blocked then raise exception 'FAIL: non-staff can write posts'; end if;
  select count(*) into n from public.posts where slug = 'zz-test-draft';
  if n <> 0 then raise exception 'FAIL: non-staff can see drafts'; end if;

  reset role;
  delete from public.posts where slug like 'zz-test-%';
end $$;
select 'All security tests passed' as result;