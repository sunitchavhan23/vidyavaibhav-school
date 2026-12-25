-- Existing School-Header installation. Preserves accounts, profiles and school entries.
begin;
drop trigger if exists school_after_user on auth.users;
drop function if exists public.school_link_teacher();
drop policy if exists school_profile_head on public.school_details;
drop policy if exists school_edit on public.school_details;
create policy school_edit on public.school_details for all to authenticated
 using(exists(select 1 from public.school_teachers where id=(select auth.uid())))
 with check(exists(select 1 from public.school_teachers where id=(select auth.uid())));
-- Return only editorial fields from explicitly published site posts.
create or replace function public.school_public_feed() returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
 'profile',(select jsonb_build_object('trust',profile->>'trust','school',profile->>'school',
 'address',profile->>'address','udise',profile->>'udise','ssc',profile->>'ssc',
 'medium',profile->>'medium','email',profile->>'email','approval',profile->>'approval')
 from public.school_details where id=1),
 'posts',coalesce((select jsonb_agg(jsonb_build_object('type',body->>'type','name',body->>'name',
 'note',body->>'note','date',body->>'date','photo',body->>'photo') order by created_at desc)
 from public.school_entries where kind='publication' and body->>'status'='प्रकाशित'),'[]'::jsonb))
$$;
revoke all on function public.school_public_feed() from public;
grant execute on function public.school_public_feed() to anon,authenticated;
commit;
