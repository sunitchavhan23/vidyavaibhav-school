begin;
create table if not exists public.school_details(
 id integer primary key check(id=1),
 profile jsonb not null check(jsonb_typeof(profile)='object')
);
alter table public.school_details enable row level security;
revoke all on public.school_details from anon,authenticated;
grant select,insert,update on public.school_details to authenticated;
drop policy if exists school_profile_read on public.school_details;
drop policy if exists school_profile_head on public.school_details;
create policy school_profile_read on public.school_details for select to authenticated
 using(exists(select 1 from public.school_teachers where id=auth.uid()));
create policy school_profile_head on public.school_details for all to authenticated
 using(exists(select 1 from public.school_teachers where id=auth.uid() and role='headmaster'))
 with check(exists(select 1 from public.school_teachers where id=auth.uid() and role='headmaster'));
commit;
