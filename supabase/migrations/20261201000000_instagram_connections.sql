-- Public account metadata is readable by workspace members. OAuth state and tokens are server-only.
create table public.instagram_accounts (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null unique references public.brands(id) on delete cascade,
  instagram_user_id text not null unique check (length(btrim(instagram_user_id)) > 0),
  username text not null check (length(btrim(username)) > 0),
  account_type text,
  profile_picture_url text,
  connected_by_id uuid references public.profiles(id) on delete set null,
  connected_at timestamptz not null default now(),
  checked_at timestamptz,
  token_expires_at timestamptz not null,
  status text not null default 'connected' check (status in ('connected', 'needs_reconnect'))
);

create table public.instagram_account_tokens (
  account_id uuid primary key references public.instagram_accounts(id) on delete cascade,
  access_token text not null,
  issued_at timestamptz not null default now()
);

create table public.instagram_oauth_states (
  state_hash text primary key,
  brand_id uuid not null references public.brands(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz not null
);
create index instagram_oauth_states_expires_at_idx on public.instagram_oauth_states(expires_at);

alter table public.instagram_accounts enable row level security;
alter table public.instagram_account_tokens enable row level security;
alter table public.instagram_oauth_states enable row level security;

revoke all on public.instagram_accounts, public.instagram_account_tokens, public.instagram_oauth_states from anon, authenticated;
grant select on public.instagram_accounts to authenticated;
grant all on public.instagram_accounts, public.instagram_account_tokens, public.instagram_oauth_states to service_role;

create policy instagram_accounts_read on public.instagram_accounts for select to authenticated
using ((select public.current_profile_id()) is not null);

-- Called only with the service role key from the OAuth callback. Both writes commit together.
create or replace function public.save_instagram_connection(
  p_brand_id uuid,
  p_profile_id uuid,
  p_instagram_user_id text,
  p_username text,
  p_account_type text,
  p_profile_picture_url text,
  p_access_token text,
  p_token_expires_at timestamptz
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_account_id uuid;
begin
  if exists (
    select 1 from public.instagram_accounts
    where instagram_user_id = p_instagram_user_id and brand_id <> p_brand_id
  ) then
    raise exception 'instagram_account_conflict';
  end if;
  if exists (
    select 1 from public.instagram_accounts
    where brand_id = p_brand_id and instagram_user_id <> p_instagram_user_id
  ) then
    raise exception 'instagram_brand_conflict';
  end if;

  insert into public.instagram_accounts (
    brand_id, instagram_user_id, username, account_type, profile_picture_url,
    connected_by_id, connected_at, checked_at, token_expires_at, status
  ) values (
    p_brand_id, p_instagram_user_id, p_username, p_account_type, p_profile_picture_url,
    p_profile_id, now(), now(), p_token_expires_at, 'connected'
  ) on conflict (brand_id) do update set
    username = excluded.username,
    account_type = excluded.account_type,
    profile_picture_url = excluded.profile_picture_url,
    connected_by_id = excluded.connected_by_id,
    connected_at = now(),
    checked_at = now(),
    token_expires_at = excluded.token_expires_at,
    status = 'connected'
  returning id into v_account_id;

  insert into public.instagram_account_tokens (account_id, access_token, issued_at)
  values (v_account_id, p_access_token, now())
  on conflict (account_id) do update set access_token = excluded.access_token, issued_at = now();

  return v_account_id;
end;
$$;

revoke all on function public.save_instagram_connection(uuid, uuid, text, text, text, text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.save_instagram_connection(uuid, uuid, text, text, text, text, text, timestamptz) to service_role;
