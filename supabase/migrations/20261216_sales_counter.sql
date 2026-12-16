-- Contador de ventas confirmadas (TEKKObuy / PideYa).
-- El admin pulsa "+1 venta" en el panel cuando confirma una venta por WhatsApp,
-- y la tienda muestra el total en tiempo real (Supabase Realtime).

create table if not exists public.sales_counter (
  id smallint primary key default 1 check (id = 1),
  total integer not null default 0 check (total >= 0),
  updated_at timestamptz not null default now()
);

insert into public.sales_counter (id, total) values (1, 0) on conflict (id) do nothing;

alter table public.sales_counter enable row level security;

drop policy if exists "sales_counter public read" on public.sales_counter;
create policy "sales_counter public read" on public.sales_counter for select using (true);

-- Nadie escribe directo en la tabla: solo a través de add_sale().
revoke insert, update, delete, truncate on public.sales_counter from anon, authenticated;
grant select on public.sales_counter to anon, authenticated;

create or replace function public.add_sale(delta integer default 1)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_total integer;
begin
  if not public.is_admin() then
    raise exception 'Solo un administrador puede registrar ventas' using errcode = '42501';
  end if;
  if delta not in (1, -1) then
    raise exception 'delta debe ser 1 o -1' using errcode = '22023';
  end if;
  update public.sales_counter
     set total = greatest(0, total + delta), updated_at = now()
   where id = 1
  returning total into new_total;
  return new_total;
end;
$$;

revoke execute on function public.add_sale(integer) from public, anon;
grant execute on function public.add_sale(integer) to authenticated;

-- Tiempo real: la tienda escucha los cambios de esta tabla.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'sales_counter'
  ) then
    alter publication supabase_realtime add table public.sales_counter;
  end if;
end;
$$;
