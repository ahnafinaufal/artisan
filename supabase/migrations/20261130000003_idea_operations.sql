-- Server-owned audit trail and atomic storyboard replacement.
create or replace function public.audit_content_idea()
returns trigger language plpgsql security definer set search_path = '' as $$
declare actor_name text;
begin
  select name into actor_name from public.profiles where id = public.current_profile_id();
  if tg_op = 'INSERT' then
    insert into public.idea_history (idea_id, actor_id, actor_name, action, kind)
    values (new.id, public.current_profile_id(), coalesce(actor_name, 'Sistem'), 'Membuat ide', 'activity');
  elsif new is distinct from old then
    insert into public.idea_history (idea_id, actor_id, actor_name, action, kind, details)
    values (new.id, public.current_profile_id(), coalesce(actor_name, 'Sistem'),
      case when new.status is distinct from old.status then 'Status: ' || old.status || ' → ' || new.status
           else 'Detail ide diperbarui' end,
      case when new.status is distinct from old.status then 'status' else 'edit' end,
      new.status_reason);
  end if;
  return new;
end;
$$;
create trigger content_ideas_audit after insert or update on public.content_ideas
for each row execute function public.audit_content_idea();

create or replace function public.replace_idea_storyboard_frames(p_idea_id text, p_frames jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
declare item jsonb; n integer := 0;
begin
  if jsonb_typeof(p_frames) <> 'array' then raise exception 'Frames must be an array'; end if;
  if not exists (
    select 1 from public.content_ideas i where i.id = p_idea_id and
      (public.current_app_role() in ('Planner', 'Approver') or i.created_by_id = public.current_profile_id())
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
revoke all on function public.replace_idea_storyboard_frames(text, jsonb) from public;
grant execute on function public.replace_idea_storyboard_frames(text, jsonb) to authenticated;
