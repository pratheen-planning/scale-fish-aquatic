-- =====================================================================
-- Scale Fish Aquatic - database setup
-- Paste ALL of this into Supabase > SQL Editor > New query, then press Run.
-- It is safe to run again later (it will not delete anything).
-- =====================================================================

-- Shop items
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  description text,
  price numeric,
  image_url text,
  available boolean not null default true,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.products add column if not exists status text not null default 'in_stock';
alter table public.products add column if not exists image_path text;

-- Gallery photos and videos
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text,
  media_type text not null check (media_type in ('image','video')),
  url text not null,
  storage_path text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.media add column if not exists category text;

-- Small settings (the stock message on the Shop page)
create table if not exists public.site_settings (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.media enable row level security;
alter table public.site_settings enable row level security;

-- Everyone can READ what is published
drop policy if exists "Public read published products" on public.products;
create policy "Public read published products" on public.products for select using (published = true);
drop policy if exists "Public read published media" on public.media;
create policy "Public read published media" on public.media for select using (published = true);
drop policy if exists "Public read settings" on public.site_settings;
create policy "Public read settings" on public.site_settings for select using (true);

-- Only a signed-in admin can ADD / CHANGE / DELETE
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all to authenticated using (true) with check (true);
drop policy if exists "Admins manage media" on public.media;
create policy "Admins manage media" on public.media for all to authenticated using (true) with check (true);
drop policy if exists "Admins manage settings" on public.site_settings;
create policy "Admins manage settings" on public.site_settings for all to authenticated using (true) with check (true);

-- Storage for uploaded photos and videos (50 MB per file)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sfa-media','sfa-media',true,52428800,
  array['image/jpeg','image/png','image/webp','video/mp4','video/quicktime','video/webm'])
on conflict (id) do update set public = true, file_size_limit = 52428800,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','video/mp4','video/quicktime','video/webm'];

drop policy if exists "Public read SFA media" on storage.objects;
create policy "Public read SFA media" on storage.objects for select using (bucket_id = 'sfa-media');
drop policy if exists "Authenticated upload SFA media" on storage.objects;
create policy "Authenticated upload SFA media" on storage.objects for insert to authenticated with check (bucket_id = 'sfa-media');
drop policy if exists "Authenticated update SFA media" on storage.objects;
create policy "Authenticated update SFA media" on storage.objects for update to authenticated using (bucket_id = 'sfa-media') with check (bucket_id = 'sfa-media');
drop policy if exists "Authenticated delete SFA media" on storage.objects;
create policy "Authenticated delete SFA media" on storage.objects for delete to authenticated using (bucket_id = 'sfa-media');
