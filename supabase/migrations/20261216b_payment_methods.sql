-- Medios de pago editables desde el panel admin.
-- logo_url apunta a una imagen del bucket product-media. Si está vacío y el nombre es
-- Bre-B, Nequi o Bancolombia, la tienda usa su logo SVG incluido.

create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  detail text not null default '' check (char_length(detail) <= 200),
  logo_url text check (logo_url is null or logo_url ~ '^https://'),
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.payment_methods enable row level security;

drop policy if exists "payment_methods public read active" on public.payment_methods;
create policy "payment_methods public read active" on public.payment_methods
  for select using (active or public.is_admin());

drop policy if exists "payment_methods admin write" on public.payment_methods;
create policy "payment_methods admin write" on public.payment_methods
  for all using (public.is_admin()) with check (public.is_admin());

grant select on public.payment_methods to anon, authenticated;
grant insert, update, delete on public.payment_methods to authenticated;

insert into public.payment_methods (name, detail, sort_order)
select * from (values
  ('Bre-B', 'Transferencia inmediata con tu llave, desde cualquier banco o billetera.', 0),
  ('Nequi', 'Pagas desde la app en segundos, a cualquier hora.', 1),
  ('Bancolombia', 'Transferencia a cuenta o pago con código QR.', 2)
) as v(name, detail, sort_order)
where not exists (select 1 from public.payment_methods);
