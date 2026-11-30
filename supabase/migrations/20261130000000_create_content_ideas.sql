-- Bank Ide Konten: one row mirrors ContentIdea in src/features/bank-ide/types.ts.
-- Supabase Auth policies can be added when the workspace's user roles are defined.
create sequence public.content_idea_number_seq;

create table public.content_ideas (
  id text primary key default ('IDE-' || lpad(nextval('public.content_idea_number_seq')::text, 4, '0')),
  title text not null,
  brand text not null,
  pillar text check (pillar in ('Edukasi', 'Hiburan', 'Promosi', 'Interaksi')),
  platforms text[] not null default '{}',
  format text check (format in ('Reels/Short', 'Carousel', 'Single Image', 'Story', 'Video Panjang')),
  priority text check (priority in ('Tinggi', 'Sedang', 'Rendah')),
  objective text check (objective in ('Awareness', 'Engagement', 'Traffic', 'Konversi')),
  campaign text,
  source text check (source in ('Tim', 'Klien', 'Tren', 'Kompetitor', 'Komentar audiens')),
  tags text[] not null default '{}',
  persona text,
  audience_problem text,
  hook text,
  angle text,
  key_points text,
  cta text,
  visual_concept text,
  draft_caption text,
  reference_links text[] not null default '{}',
  reference_notes text,
  pic text,
  target_date date,
  relevance_score smallint check (relevance_score between 1 and 5),
  impact_score smallint check (impact_score between 1 and 5),
  ease_score smallint check (ease_score between 1 and 5),
  status text not null default 'Draft'
    check (status in ('Draft', 'Diajukan', 'Revisi', 'Disetujui', 'Ditunda', 'Ditolak', 'Jadi Konten')),
  status_reason text,
  linked_content_id text,
  is_archived boolean not null default false,
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  comments jsonb not null default '[]'::jsonb check (jsonb_typeof(comments) = 'array'),
  history jsonb not null default '[]'::jsonb check (jsonb_typeof(history) = 'array'),
  constraint content_ideas_id_format check (id ~ '^IDE-[0-9]{4,}$'),
  constraint content_ideas_title_not_blank check (length(btrim(title)) > 0),
  constraint content_ideas_brand_not_blank check (length(btrim(brand)) > 0),
  constraint content_ideas_platforms_valid check (platforms <@ array['Instagram', 'TikTok', 'YouTube']::text[]),
  constraint content_ideas_linked_content_status check (linked_content_id is null or status = 'Jadi Konten')
);

create index content_ideas_status_idx on public.content_ideas (status) where not is_archived;
create index content_ideas_brand_idx on public.content_ideas (brand) where not is_archived;
create index content_ideas_target_date_idx on public.content_ideas (target_date) where not is_archived;
create index content_ideas_created_at_idx on public.content_ideas (created_at desc);

create function public.set_content_idea_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger content_ideas_updated_at
before update on public.content_ideas
for each row execute function public.set_content_idea_updated_at();

-- Keep client access closed until authentication and role based policies exist.
alter table public.content_ideas enable row level security;
