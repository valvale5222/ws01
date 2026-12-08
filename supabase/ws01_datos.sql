-- =========================================================================
-- WS01 · Sesión compartida en vivo
-- Pegar y ejecutar una sola vez en Supabase → SQL Editor → New query → Run
-- =========================================================================

create table if not exists public.ws01_datos (
  sesion      text        not null check (char_length(sesion) between 1 and 60),
  clave       text        not null check (char_length(clave) between 1 and 200),
  valor       jsonb,                         -- null = registro eliminado
  origen      text,                          -- navegador que hizo el último cambio
  updated_at  timestamptz not null default now(),
  primary key (sesion, clave),
  constraint ws01_valor_tamano check (valor is null or octet_length(valor::text) <= 100000)
);

-- Fecha de modificación siempre puesta por el servidor
create or replace function public.ws01_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists ws01_touch on public.ws01_datos;
create trigger ws01_touch before insert or update on public.ws01_datos
  for each row execute function public.ws01_touch();

-- Acceso con la clave pública (anon): leer, crear y modificar. No se permite borrar filas.
alter table public.ws01_datos enable row level security;
grant select, insert, update on public.ws01_datos to anon, authenticated;

drop policy if exists ws01_leer on public.ws01_datos;
drop policy if exists ws01_crear on public.ws01_datos;
drop policy if exists ws01_modificar on public.ws01_datos;
create policy ws01_leer      on public.ws01_datos for select to anon, authenticated using (true);
create policy ws01_crear     on public.ws01_datos for insert to anon, authenticated with check (true);
create policy ws01_modificar on public.ws01_datos for update to anon, authenticated using (true) with check (true);

-- Cambios en vivo (Realtime)
do $$
begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'ws01_datos') then
    alter publication supabase_realtime add table public.ws01_datos;
  end if;
end $$;

-- -------------------------------------------------------------------------
-- Consultas útiles después del taller
-- -------------------------------------------------------------------------
-- Todos los aportes de una sesión, por sección:
--   select split_part(clave, '/', 2) as seccion, valor, updated_at
--   from public.ws01_datos
--   where sesion = 'ws01' and clave like 'rec/%' and valor is not null
--   order by seccion, valor->>'ts';
--
-- Vaciar una sesión de prueba:
--   delete from public.ws01_datos where sesion = 'prueba';
