begin;
create table public.school_teachers(role text not null default 'teacher' check(role in ('teacher','headmaster')), id uuid primary key references auth.users(id) on delete cascade);
create table public.school_entries(
 id uuid primary key default gen_random_uuid(),kind text not null,body jsonb not null check(jsonb_typeof(body)='object'),
 parent uuid references public.school_entries(id) on delete restrict,
 rev int not null default 1,created_at timestamptz not null default now(),
 check(parent is not distinct from (body->>'student')::uuid)
);
create unique index school_uniq on public.school_entries(kind,(body->>'uniqueKey'));
create index school_parent on public.school_entries(parent);
alter table public.school_teachers enable row level security;
alter table public.school_entries enable row level security;
revoke all on public.school_teachers,public.school_entries from anon,authenticated;
grant select on public.school_teachers to authenticated;
grant select,insert,update,delete on public.school_entries to authenticated;
create policy own_membership on public.school_teachers for select to authenticated using(id=(select auth.uid()));
create policy teachers_only on public.school_entries for all to authenticated
using(exists(select 1 from public.school_teachers where id=(select auth.uid())))
with check(exists(select 1 from public.school_teachers where id=(select auth.uid())));
create unique index school_one_head on public.school_teachers(role) where role='headmaster';
commit;
