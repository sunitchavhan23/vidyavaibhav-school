-- Existing public portal. Run once in Supabase SQL Editor.
begin;
create table if not exists public.school_activity(
 event_id bigint generated always as identity primary key,
 changed_at timestamptz not null default now(), actor text not null,
 operation text not null, kind text not null, record_id text not null
);
alter table public.school_activity enable row level security;
revoke all on public.school_activity from public,anon,authenticated;
grant select on public.school_activity to authenticated;
drop policy if exists activity_read on public.school_activity;
create policy activity_read on public.school_activity for select to authenticated
 using(exists(select 1 from public.school_teachers where id=(select auth.uid())));
create or replace function public.capture_school_activity() returns trigger
language plpgsql security definer set search_path='' as $$
declare
 item jsonb;
 op text:=tg_op;
begin
 if tg_op='DELETE' then item:=to_jsonb(old); else item:=to_jsonb(new); end if;
 if tg_op='INSERT' and item->'body'->>'sourceAction' in ('PROMOTE','IMPORT') then
   op:=item->'body'->>'sourceAction';
 elsif tg_op='UPDATE' and tg_table_name='school_entries' then
   if (to_jsonb(old)->'body'->>'archived') is distinct from (item->'body'->>'archived') then
     op:=case when item->'body'->>'archived'='true' then 'ARCHIVE' else 'RESTORE' end;
   end if;
 end if;
 insert into public.school_activity(actor,operation,kind,record_id)
 values(coalesce(auth.jwt()->>'email',auth.uid()::text,'Database'),op,coalesce(item->>'kind','profile'),item->>'id');
 return null;
end;
$$;
revoke all on function public.capture_school_activity() from public,anon,authenticated;
drop trigger if exists log_school_entry on public.school_entries;
create trigger log_school_entry after insert or update or delete on public.school_entries
 for each row execute function public.capture_school_activity();
drop trigger if exists log_school_profile on public.school_details;
create trigger log_school_profile after insert or update or delete on public.school_details
 for each row execute function public.capture_school_activity();
create unique index if not exists school_gr_year on public.school_entries
 ((body->>'year'),(lower(translate(btrim(body->>'gr'),'०१२३४५६७८९','0123456789'))))
 where kind='admission';
commit;
