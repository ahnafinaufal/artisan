-- Auth users are linked to public.profiles by auth_user_id.
create or replace function public.current_profile_id()
returns uuid language sql stable security definer set search_path = ''
as $$ select id from public.profiles where auth_user_id = (select auth.uid()) and is_active limit 1 $$;

create or replace function public.current_app_role()
returns text language sql stable security definer set search_path = ''
as $$ select role from public.profiles where auth_user_id = (select auth.uid()) and is_active limit 1 $$;

revoke all on function public.current_profile_id() from public;
revoke all on function public.current_app_role() from public;
grant execute on function public.current_profile_id() to authenticated;
grant execute on function public.current_app_role() to authenticated;

grant usage on schema public to authenticated;
grant usage on sequence public.content_idea_number_seq to authenticated;
grant select, insert, update, delete on public.content_ideas to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update on public.brands, public.campaigns, public.content_pillars to authenticated;
grant select, insert, update, delete on public.idea_comments, public.idea_history, public.idea_storyboard_frames to authenticated;

create policy profiles_read on public.profiles for select to authenticated
using ((select public.current_profile_id()) is not null);

create policy brands_read on public.brands for select to authenticated
using ((select public.current_profile_id()) is not null);
create policy brands_write on public.brands for insert to authenticated
with check ((select public.current_app_role()) in ('Planner', 'Approver'));
create policy brands_update on public.brands for update to authenticated
using ((select public.current_app_role()) in ('Planner', 'Approver'))
with check ((select public.current_app_role()) in ('Planner', 'Approver'));

create policy campaigns_read on public.campaigns for select to authenticated
using ((select public.current_profile_id()) is not null);
create policy campaigns_write on public.campaigns for insert to authenticated
with check ((select public.current_app_role()) in ('Planner', 'Approver'));
create policy campaigns_update on public.campaigns for update to authenticated
using ((select public.current_app_role()) in ('Planner', 'Approver'))
with check ((select public.current_app_role()) in ('Planner', 'Approver'));

create policy pillars_read on public.content_pillars for select to authenticated
using ((select public.current_profile_id()) is not null);
create policy pillars_write on public.content_pillars for insert to authenticated
with check ((select public.current_app_role()) in ('Planner', 'Approver'));
create policy pillars_update on public.content_pillars for update to authenticated
using ((select public.current_app_role()) in ('Planner', 'Approver'))
with check ((select public.current_app_role()) in ('Planner', 'Approver'));

create policy ideas_read on public.content_ideas for select to authenticated
using ((select public.current_profile_id()) is not null);
create policy ideas_insert on public.content_ideas for insert to authenticated
with check (
  created_by_id = (select public.current_profile_id())
  and (status in ('Draft', 'Diajukan') or (select public.current_app_role()) = 'Approver')
);
create policy ideas_update on public.content_ideas for update to authenticated
using (
  (select public.current_app_role()) in ('Planner', 'Approver')
  or (created_by_id = (select public.current_profile_id()) and status in ('Draft', 'Revisi'))
)
with check (
  (select public.current_app_role()) in ('Planner', 'Approver')
  or (created_by_id = (select public.current_profile_id()) and status in ('Draft', 'Diajukan'))
);
create policy ideas_delete on public.content_ideas for delete to authenticated
using (
  (select public.current_app_role()) in ('Planner', 'Approver')
  or (created_by_id = (select public.current_profile_id()) and status = 'Draft')
);

create or replace function public.check_idea_status_change()
returns trigger language plpgsql set search_path = '' as $$
declare app_role text;
begin
  if (select auth.uid()) is null or new.status = old.status then return new; end if;
  app_role := public.current_app_role();
  if app_role = 'Pengusul' and new.status not in ('Draft', 'Diajukan') then
    raise exception 'Pengusul cannot set this status';
  end if;
  if app_role = 'Planner' and new.status in ('Disetujui', 'Ditolak', 'Jadi Konten') then
    raise exception 'Only Approver can set this status';
  end if;
  return new;
end;
$$;
create trigger content_ideas_status_guard before update on public.content_ideas
for each row execute function public.check_idea_status_change();

create policy comments_read on public.idea_comments for select to authenticated
using ((select public.current_profile_id()) is not null);
create policy comments_insert on public.idea_comments for insert to authenticated
with check (author_id = (select public.current_profile_id()));

create policy history_read on public.idea_history for select to authenticated
using ((select public.current_profile_id()) is not null);
create policy history_insert on public.idea_history for insert to authenticated
with check (actor_id = (select public.current_profile_id()));

create policy frames_read on public.idea_storyboard_frames for select to authenticated
using ((select public.current_profile_id()) is not null);
create policy frames_insert on public.idea_storyboard_frames for insert to authenticated
with check (exists (
  select 1 from public.content_ideas i where i.id = idea_id and
    ((select public.current_app_role()) in ('Planner', 'Approver') or i.created_by_id = (select public.current_profile_id()))
));
create policy frames_update on public.idea_storyboard_frames for update to authenticated
using (exists (
  select 1 from public.content_ideas i where i.id = idea_id and
    ((select public.current_app_role()) in ('Planner', 'Approver') or i.created_by_id = (select public.current_profile_id()))
))
with check (exists (
  select 1 from public.content_ideas i where i.id = idea_id and
    ((select public.current_app_role()) in ('Planner', 'Approver') or i.created_by_id = (select public.current_profile_id()))
));
create policy frames_delete on public.idea_storyboard_frames for delete to authenticated
using (exists (
  select 1 from public.content_ideas i where i.id = idea_id and
    ((select public.current_app_role()) in ('Planner', 'Approver') or i.created_by_id = (select public.current_profile_id()))
));
