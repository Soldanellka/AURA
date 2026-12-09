-- =====================================================================
-- AURA – initial schema (M2)
-- Tables, Row Level Security, auto-profile on sign-up, private storage.
-- Safe to run once on a fresh project (Supabase SQL Editor or
-- `supabase db push` as supabase/migrations/20261207181301_init_aura.sql).
-- =====================================================================

-- ---------- helpers ---------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- profiles (1 row per user) ---------------------------------
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  display_name  text,
  locale        text not null default 'sk' check (locale in ('en', 'sk')),
  height_cm     smallint check (height_cm between 100 and 230),
  size          text,
  color_season  text,          -- e.g. 'soft_summer'
  undertone     text check (undertone in ('cool', 'neutral', 'warm')),
  body_shape    text,          -- e.g. 'hourglass'
  face_shape    text,          -- e.g. 'oval'
  style_dna     jsonb not null default '{}'::jsonb,  -- {"classic":82,"minimal":68,...}
  onboarded_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------- photos used for the Aura analysis -------------------------
create table public.profile_photos (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind          text not null check (kind in ('face', 'front', 'side')),
  storage_path  text not null,  -- path inside bucket 'user-photos'
  created_at    timestamptz not null default now()
);

-- ---------- scanner profiles ------------------------------------------
create table public.skin_profiles (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  skin_types   text[] not null default '{}',
  allergies    text[] not null default '{}',
  preferences  text[] not null default '{}',
  updated_at   timestamptz not null default now()
);

create table public.fabric_profiles (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  body_flags   text[] not null default '{}',
  allergies    text[] not null default '{}',
  preferences  text[] not null default '{}',
  updated_at   timestamptz not null default now()
);

-- ---------- wardrobe --------------------------------------------------
create table public.wardrobe_items (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category      text not null check (category in ('jackets', 'shoes', 'dresses', 'pants', 'tops', 'accessories')),
  name          text not null,
  colors        text[] not null default '{}',
  material      jsonb not null default '[]'::jsonb,  -- [{"fibre":"cotton","pct":80},...]
  cut           text,
  image_path    text,          -- path inside bucket 'wardrobe'
  wear_count    integer not null default 0 check (wear_count >= 0),
  last_worn_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------- outfits ---------------------------------------------------
create table public.outfits (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  occasion    text not null check (occasion in ('court', 'work', 'meeting', 'theatre', 'date', 'sport', 'casual')),
  item_ids    uuid[] not null default '{}',
  hair        text,
  makeup      text,
  reason      text,
  worn        boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ---------- try-ons ---------------------------------------------------
create table public.tryons (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null default auth.uid() references auth.users (id) on delete cascade,
  source_image_path   text,
  fit_score           smallint check (fit_score between 0 and 100),
  reasons             jsonb not null default '[]'::jsonb,
  preview_image_path  text,
  decision            text check (decision in ('bought', 'skipped')),
  created_at          timestamptz not null default now()
);

-- ---------- scans (cosmetics + fabrics) -------------------------------
create table public.scans (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  mode          text not null check (mode in ('cosmetics', 'fabrics')),
  product_name  text,
  raw_text      text not null,
  verdict       text not null check (verdict in ('suitable', 'caution', 'unsuitable')),  -- same values as the scanner engine (src/scanner/engine/types.ts)
  score         smallint not null check (score between 0 and 100),
  reasons       jsonb not null default '[]'::jsonb,
  created_at    timestamptz not null default now()
);

-- ---------- indexes ---------------------------------------------------
create index profile_photos_user_idx on public.profile_photos (user_id);
create index wardrobe_items_user_idx on public.wardrobe_items (user_id, category);
create index outfits_user_idx        on public.outfits (user_id, created_at desc);
create index tryons_user_idx         on public.tryons (user_id, created_at desc);
create index scans_user_idx          on public.scans (user_id, created_at desc);

-- ---------- updated_at triggers ---------------------------------------
create trigger profiles_updated_at        before update on public.profiles        for each row execute function public.set_updated_at();
create trigger skin_profiles_updated_at   before update on public.skin_profiles   for each row execute function public.set_updated_at();
create trigger fabric_profiles_updated_at before update on public.fabric_profiles for each row execute function public.set_updated_at();
create trigger wardrobe_items_updated_at  before update on public.wardrobe_items  for each row execute function public.set_updated_at();

-- ---------- auto-create profile rows on sign-up -----------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)));
  insert into public.skin_profiles (user_id) values (new.id);
  insert into public.fabric_profiles (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Row Level Security: everyone sees only their own rows -----
alter table public.profiles        enable row level security;
alter table public.profile_photos  enable row level security;
alter table public.skin_profiles   enable row level security;
alter table public.fabric_profiles enable row level security;
alter table public.wardrobe_items  enable row level security;
alter table public.outfits         enable row level security;
alter table public.tryons          enable row level security;
alter table public.scans           enable row level security;

-- profiles: key is id
create policy "own profile: select" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "own profile: update" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- scanner profiles: one row per user, created by trigger
create policy "own skin profile: select"   on public.skin_profiles   for select to authenticated using ((select auth.uid()) = user_id);
create policy "own skin profile: update"   on public.skin_profiles   for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own fabric profile: select" on public.fabric_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy "own fabric profile: update" on public.fabric_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- per-user tables: full CRUD on own rows
do $$
declare t text;
begin
  foreach t in array array['profile_photos', 'wardrobe_items', 'outfits', 'tryons', 'scans'] loop
    execute format('create policy "own rows: select" on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('create policy "own rows: insert" on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "own rows: update" on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "own rows: delete" on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', t);
  end loop;
end $$;

-- ---------- API grants: signed-in users only, nothing for anon --------
-- Supabase's default privileges give anon and authenticated ALL (incl. TRUNCATE, which RLS
-- does not cover) on new tables, so revoke from both first, then grant only what is needed.
revoke all on public.profiles, public.profile_photos, public.skin_profiles, public.fabric_profiles,
              public.wardrobe_items, public.outfits, public.tryons, public.scans from anon, authenticated;
grant select, update                 on public.profiles, public.skin_profiles, public.fabric_profiles to authenticated;
grant select, insert, update, delete on public.profile_photos, public.wardrobe_items, public.outfits, public.tryons, public.scans to authenticated;

-- ---------- private storage buckets -----------------------------------
-- Files are stored as <user_id>/<file>, e.g. 2f1c…/front.jpg
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('user-photos', 'user-photos', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  ('wardrobe',    'wardrobe',    false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  ('scans',       'scans',       false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/heic'])
on conflict (id) do nothing;

create policy "own files: select" on storage.objects for select to authenticated
  using (bucket_id in ('user-photos', 'wardrobe', 'scans') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own files: insert" on storage.objects for insert to authenticated
  with check (bucket_id in ('user-photos', 'wardrobe', 'scans') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own files: update" on storage.objects for update to authenticated
  using (bucket_id in ('user-photos', 'wardrobe', 'scans') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own files: delete" on storage.objects for delete to authenticated
  using (bucket_id in ('user-photos', 'wardrobe', 'scans') and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Account deletion (GDPR): deleting the auth user cascades to every table above.
-- Storage files must be removed by the delete-account Edge Function (M8) before deleting the user.
