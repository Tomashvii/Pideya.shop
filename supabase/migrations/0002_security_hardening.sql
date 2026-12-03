-- PideYa.shop · endurecimiento de seguridad (auditoría 2026-12-03)
-- Idempotente: se puede ejecutar varias veces.

-- 1) search_path fijo en la función del trigger (lint 0011 de Supabase).
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

-- 2) Privilegios mínimos. RLS ya bloquea las escrituras, pero TRUNCATE ignora RLS
--    y la tabla admins nunca debe escribirse desde la API pública.
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
revoke insert, update, delete on public.admins from anon, authenticated;
revoke insert, update, delete on public.products, public.categories, public.settings from anon;
alter default privileges in schema public revoke truncate, references, trigger on tables from anon, authenticated;

-- 3) Storage: el bucket es público, así que las URLs /object/public/... siguen funcionando
--    sin política SELECT. Restringir SELECT a admins evita que cualquiera liste todos los archivos.
drop policy if exists "media public read" on storage.objects;
drop policy if exists "media admin read" on storage.objects;
create policy "media admin read" on storage.objects for select
  using (bucket_id = 'product-media' and public.is_admin());

-- UPDATE también exige with check (que no se pueda mover un archivo a otro bucket).
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update
  using (bucket_id = 'product-media' and public.is_admin())
  with check (bucket_id = 'product-media' and public.is_admin());

-- Límite de tamaño y tipos permitidos en el servidor (igual que en el panel).
update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']
where id = 'product-media';

-- 4) Validación de datos en la base (defensa contra datos maliciosos o rotos).
alter table public.products drop constraint if exists products_name_len;
alter table public.products add constraint products_name_len check (char_length(name) between 1 and 160);
alter table public.products drop constraint if exists products_desc_len;
alter table public.products add constraint products_desc_len check (char_length(description) <= 5000);
alter table public.products drop constraint if exists products_slug_fmt;
alter table public.products add constraint products_slug_fmt check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 160);
alter table public.products drop constraint if exists products_label_len;
alter table public.products add constraint products_label_len check (promo_label is null or char_length(promo_label) <= 40);
alter table public.products drop constraint if exists products_media_https;
alter table public.products add constraint products_media_https check (
  cardinality(images) <= 10 and cardinality(videos) <= 3
  and array_to_string(images, ' ') !~ '(^| )(?!https://)\S'
  and array_to_string(videos, ' ') !~ '(^| )(?!https://)\S'
);

alter table public.categories drop constraint if exists categories_name_len;
alter table public.categories add constraint categories_name_len check (char_length(name) between 1 and 80);
alter table public.categories drop constraint if exists categories_slug_fmt;
alter table public.categories add constraint categories_slug_fmt check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
alter table public.categories drop constraint if exists categories_icon_len;
alter table public.categories add constraint categories_icon_len check (icon is null or char_length(icon) <= 16);

alter table public.settings drop constraint if exists settings_values;
alter table public.settings add constraint settings_values check (
  char_length(value) <= 500
  and (key <> 'whatsapp_number' or value ~ '^[0-9]{0,15}$')
  and (key <> 'hero_video' or value = '' or value ~ '^(https://|/)[^\s<>"]*$')
);
