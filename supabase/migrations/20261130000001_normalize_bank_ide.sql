-- Master data and editable storyboard for Bank Ide.
create table public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(btrim(name)) > 0),
  visual_guidance text,
  is_active boolean not null default true
);

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null unique check (length(btrim(name)) > 0),
  avatar_url text,
  role text not null default 'Pengusul' check (role in ('Pengusul', 'Planner', 'Approver')),
  is_active boolean not null default true
);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete restrict,
  name text not null check (length(btrim(name)) > 0),
  is_active boolean not null default true,
  unique (brand_id, name),
  unique (id, brand_id)
);

create table public.content_pillars (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(btrim(name)) > 0),
  is_active boolean not null default true
);

insert into public.brands (name, visual_guidance) values
  ('GlowSkin ID', 'Cahaya alami, tekstur dewy, tone hangat'),
  ('Kopi Nusantara', 'Tone earthy, close-up tekstur, cahaya sore'),
  ('Artisan Studio', 'Natural light, ruang kerja rapi, aksen netral'),
  ('FitLife Daily', 'Kontras tinggi, gerak dinamis, tone energik');

insert into public.profiles (name, role) values
  ('Naufal', 'Approver'), ('Rania', 'Planner'), ('Dimas', 'Pengusul'),
  ('Sinta', 'Planner'), ('Bima', 'Pengusul');

insert into public.content_pillars (name) values
  ('Edukasi'), ('Hiburan'), ('Promosi'), ('Interaksi');

insert into public.campaigns (brand_id, name)
select b.id, c.name from public.brands b
cross join (values ('Harbolnas 12.12'), ('Ramadan Campaign'), ('New Launch Q4'),
                   ('Brand Awareness'), ('Payday Promo')) as c(name);

insert into public.brands (name)
select distinct brand from public.content_ideas where length(btrim(brand)) > 0
on conflict (name) do nothing;

insert into public.profiles (name)
select name from (
  select pic as name from public.content_ideas where pic is not null
  union select created_by from public.content_ideas
) people where length(btrim(name)) > 0
on conflict (name) do nothing;

insert into public.content_pillars (name)
select distinct pillar from public.content_ideas where pillar is not null
on conflict (name) do nothing;

insert into public.campaigns (brand_id, name)
select distinct b.id, i.campaign from public.content_ideas i
join public.brands b on b.name = i.brand
where i.campaign is not null
on conflict (brand_id, name) do nothing;

alter table public.content_ideas
  add column brand_id uuid references public.brands(id) on delete restrict,
  add column pic_id uuid references public.profiles(id) on delete set null,
  add column created_by_id uuid references public.profiles(id) on delete set null,
  add column campaign_id uuid,
  add column pillar_id uuid references public.content_pillars(id) on delete set null;

alter table public.content_ideas drop constraint if exists content_ideas_pillar_check;

update public.content_ideas i set
  brand_id = (select id from public.brands where name = i.brand),
  pic_id = (select id from public.profiles where name = i.pic),
  created_by_id = (select id from public.profiles where name = i.created_by),
  pillar_id = (select id from public.content_pillars where name = i.pillar);

update public.content_ideas i set campaign_id = c.id
from public.campaigns c
where c.brand_id = i.brand_id and c.name = i.campaign;

alter table public.content_ideas
  add constraint content_ideas_campaign_brand_fk
    foreign key (campaign_id, brand_id) references public.campaigns(id, brand_id),
  add constraint content_ideas_brand_required check (brand_id is not null) not valid;

create index content_ideas_brand_id_idx on public.content_ideas (brand_id);
create index content_ideas_pic_id_idx on public.content_ideas (pic_id);
create index content_ideas_campaign_id_idx on public.content_ideas (campaign_id);

create table public.idea_comments (
  id uuid primary key default gen_random_uuid(),
  idea_id text not null references public.content_ideas(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  role text not null check (role in ('Pengusul', 'Planner', 'Approver')),
  body text not null check (length(btrim(body)) > 0),
  created_at timestamptz not null default now()
);
create index idea_comments_idea_idx on public.idea_comments (idea_id, created_at);

create table public.idea_history (
  id uuid primary key default gen_random_uuid(),
  idea_id text not null references public.content_ideas(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text not null,
  action text not null,
  kind text check (kind in ('edit', 'status', 'activity')),
  details text,
  created_at timestamptz not null default now()
);
create index idea_history_idea_idx on public.idea_history (idea_id, created_at);

create table public.idea_storyboard_frames (
  id uuid primary key default gen_random_uuid(),
  idea_id text not null references public.content_ideas(id) on delete cascade,
  position integer not null check (position > 0),
  start_second integer not null default 0 check (start_second >= 0),
  end_second integer not null default 0 check (end_second >= start_second),
  label text not null default '',
  title text not null default '',
  visual_description text not null default '',
  vo_title text not null default '',
  vo_script text not null default '',
  shot text not null default '',
  camera text not null default '',
  audio text not null default '',
  image_url text,
  image_alt text,
  unique (idea_id, position)
);

insert into public.idea_comments (idea_id, author_id, author_name, role, body, created_at)
select i.id, p.id, x.item->>'author', x.item->>'role', x.item->>'text', (x.item->>'createdAt')::timestamptz
from public.content_ideas i cross join lateral jsonb_array_elements(i.comments) x(item)
left join public.profiles p on p.name = x.item->>'author';

insert into public.idea_history (idea_id, actor_id, actor_name, action, kind, details, created_at)
select i.id, p.id, x.item->>'actor', x.item->>'action', x.item->>'kind', x.item->>'details', (x.item->>'timestamp')::timestamptz
from public.content_ideas i cross join lateral jsonb_array_elements(i.history) x(item)
left join public.profiles p on p.name = x.item->>'actor';

alter table public.brands enable row level security;
alter table public.profiles enable row level security;
alter table public.campaigns enable row level security;
alter table public.content_pillars enable row level security;
alter table public.idea_comments enable row level security;
alter table public.idea_history enable row level security;
alter table public.idea_storyboard_frames enable row level security;
