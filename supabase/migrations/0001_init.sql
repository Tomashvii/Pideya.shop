-- PideYa.shop · esquema inicial (tienda + panel admin)
-- Ejecutar en Supabase: SQL Editor → pegar → Run.

create extension if not exists "pgcrypto";

-- ───────────── Admins ─────────────
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ───────────── Categorías ─────────────
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  icon text,                     -- emoji opcional
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ───────────── Productos ─────────────
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  price numeric(12,0) not null check (price >= 0),          -- COP, sin decimales
  promo_price numeric(12,0) check (promo_price is null or promo_price >= 0),
  promo_label text,                                         -- p.ej. "2x1", "-20%"
  promo_ends_at timestamptz,                                -- null = sin vencimiento
  category_id uuid references public.categories(id) on delete set null,
  images text[] not null default '{}',                      -- URLs públicas (Storage)
  videos text[] not null default '{}',                      -- URLs públicas de videos cortos (Storage)
  status text not null default 'active' check (status in ('active','discontinued')),
  featured boolean not null default false,
  stock int check (stock is null or stock >= 0),            -- null = no se controla
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_status_idx on public.products(status);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
for each row execute function public.touch_updated_at();

-- Precio final con promo vigente (para la tienda)
create or replace view public.products_public
with (security_invoker = true) as
select p.*,
  (p.promo_price is not null and (p.promo_ends_at is null or p.promo_ends_at > now())) as promo_active,
  case when p.promo_price is not null and (p.promo_ends_at is null or p.promo_ends_at > now())
       then p.promo_price else p.price end as final_price
from public.products p
where p.status = 'active';

-- ───────────── Ajustes de la tienda ─────────────
create table if not exists public.settings (
  key text primary key,
  value text not null default ''
);
insert into public.settings(key, value) values
  ('whatsapp_number', ''),          -- formato internacional sin +, p.ej. 573001234567
  ('store_name', 'PideYa.shop')
on conflict (key) do nothing;

-- ───────────── RLS ─────────────
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.settings enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select using (user_id = auth.uid());

drop policy if exists "categories public read" on public.categories;
create policy "categories public read" on public.categories for select using (true);
drop policy if exists "categories admin write" on public.categories;
create policy "categories admin write" on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products public read active" on public.products;
create policy "products public read active" on public.products for select using (status = 'active' or public.is_admin());
drop policy if exists "products admin write" on public.products;
create policy "products admin write" on public.products for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "settings public read" on public.settings;
create policy "settings public read" on public.settings for select using (true);
drop policy if exists "settings admin write" on public.settings;
create policy "settings admin write" on public.settings for all using (public.is_admin()) with check (public.is_admin());

-- ───────────── Storage ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-media', 'product-media', true, 52428800,
        array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime'])
on conflict (id) do nothing;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'product-media');
drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects for insert with check (bucket_id = 'product-media' and public.is_admin());
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update using (bucket_id = 'product-media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'product-media' and public.is_admin());

-- ───────────── Primer admin ─────────────
-- 1) Crea el usuario en Authentication → Users → Add user (email + contraseña).
-- 2) Ejecuta:  insert into public.admins(user_id) select id from auth.users where email = 'TU_EMAIL';
