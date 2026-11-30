-- Remove transitional text/JSON copies after relational data is populated.
alter table public.content_ideas validate constraint content_ideas_brand_required;
alter table public.content_ideas alter column brand_id set not null;
alter table public.content_ideas alter column created_by_id set not null;
alter table public.content_ideas drop constraint if exists content_ideas_brand_not_blank;
drop index if exists public.content_ideas_brand_idx;
alter table public.content_ideas
  drop column brand,
  drop column pillar,
  drop column campaign,
  drop column pic,
  drop column created_by,
  drop column comments,
  drop column history;

-- Clients can edit idea content, but cannot rewrite identity or audit data.
revoke insert, update on public.content_ideas from authenticated;
grant insert (title, brand_id, pillar_id, platforms, format, priority, objective,
  campaign_id, source, tags, persona, audience_problem, hook, angle, key_points,
  cta, visual_concept, draft_caption, reference_links, reference_notes, pic_id,
  target_date, relevance_score, impact_score, ease_score, status, status_reason,
  linked_content_id, is_archived, created_by_id)
on public.content_ideas to authenticated;
grant update (title, brand_id, pillar_id, platforms, format, priority, objective,
  campaign_id, source, tags, persona, audience_problem, hook, angle, key_points,
  cta, visual_concept, draft_caption, reference_links, reference_notes, pic_id,
  target_date, relevance_score, impact_score, ease_score, status, status_reason,
  linked_content_id, is_archived)
on public.content_ideas to authenticated;

revoke insert, update, delete on public.idea_history from authenticated;
revoke update, delete on public.idea_comments from authenticated;

create or replace function public.set_idea_comment_author()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  select name, role into new.author_name, new.role
  from public.profiles where id = public.current_profile_id();
  if new.author_name is null then raise exception 'Active profile required'; end if;
  new.author_id := public.current_profile_id();
  return new;
end;
$$;
create trigger idea_comments_author before insert on public.idea_comments
for each row execute function public.set_idea_comment_author();

drop policy frames_insert on public.idea_storyboard_frames;
drop policy frames_update on public.idea_storyboard_frames;
drop policy frames_delete on public.idea_storyboard_frames;
create policy frames_insert on public.idea_storyboard_frames for insert to authenticated
with check (exists (
  select 1 from public.content_ideas i where i.id = idea_id and
    (public.current_app_role() in ('Planner', 'Approver') or
      (i.created_by_id = public.current_profile_id() and i.status in ('Draft', 'Revisi')))
));
create policy frames_update on public.idea_storyboard_frames for update to authenticated
using (exists (
  select 1 from public.content_ideas i where i.id = idea_id and
    (public.current_app_role() in ('Planner', 'Approver') or
      (i.created_by_id = public.current_profile_id() and i.status in ('Draft', 'Revisi')))
))
with check (exists (
  select 1 from public.content_ideas i where i.id = idea_id and
    (public.current_app_role() in ('Planner', 'Approver') or
      (i.created_by_id = public.current_profile_id() and i.status in ('Draft', 'Revisi')))
));
create policy frames_delete on public.idea_storyboard_frames for delete to authenticated
using (exists (
  select 1 from public.content_ideas i where i.id = idea_id and
    (public.current_app_role() in ('Planner', 'Approver') or
      (i.created_by_id = public.current_profile_id() and i.status in ('Draft', 'Revisi')))
));

create or replace function public.replace_idea_storyboard_frames(p_idea_id text, p_frames jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
declare item jsonb; n integer := 0;
begin
  if jsonb_typeof(p_frames) <> 'array' then raise exception 'Frames must be an array'; end if;
  if not exists (
    select 1 from public.content_ideas i where i.id = p_idea_id and
      (public.current_app_role() in ('Planner', 'Approver') or
        (i.created_by_id = public.current_profile_id() and i.status in ('Draft', 'Revisi')))
  ) then raise exception 'Not allowed to edit storyboard'; end if;
  delete from public.idea_storyboard_frames where idea_id = p_idea_id;
  for item in select value from jsonb_array_elements(p_frames) loop
    n := n + 1;
    insert into public.idea_storyboard_frames
      (idea_id, position, start_second, end_second, label, title, visual_description,
       vo_title, vo_script, shot, camera, audio, image_url, image_alt)
    values
      (p_idea_id, n, (item->>'startSecond')::integer, (item->>'endSecond')::integer,
       coalesce(item->>'label', ''), coalesce(item->>'title', ''),
       coalesce(item->>'visualDescription', ''), coalesce(item->>'voTitle', ''),
       coalesce(item->>'voScript', ''), coalesce(item->>'shot', ''),
       coalesce(item->>'camera', ''), coalesce(item->>'audio', ''),
       nullif(item->>'imageUrl', ''), nullif(item->>'imageAlt', ''));
  end loop;
end;
$$;
