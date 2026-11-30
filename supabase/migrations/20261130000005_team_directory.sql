-- Planners may add assignable PIC profiles without creating login accounts.
grant insert (name) on public.profiles to authenticated;
create policy profiles_insert_unlinked_pic on public.profiles for insert to authenticated
with check (
  auth_user_id is null and role = 'Pengusul'
  and (select public.current_app_role()) in ('Planner', 'Approver')
);
