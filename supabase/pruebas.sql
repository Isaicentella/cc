-- Llamada de prueba sin cuenta: una por persona (por dirección de internet),
-- con un tope diario global para cuidar el gasto. Solo el servidor la usa,
-- a través de estas dos funciones; la tabla no se puede leer desde afuera.
create table if not exists public.pruebas (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  inicio timestamptz not null default now()
);
create index if not exists pruebas_ip_idx on public.pruebas (ip_hash, inicio desc);
create index if not exists pruebas_inicio_idx on public.pruebas (inicio desc);
alter table public.pruebas enable row level security;

create or replace function public.iniciar_prueba(p_ip text)
returns uuid language plpgsql security definer set search_path = public as $$
declare nuevo uuid;
begin
  if length(coalesce(p_ip, '')) < 16 then return null; end if;
  -- Una prueba por dirección cada 30 días.
  if exists (select 1 from pruebas where ip_hash = p_ip and inicio > now() - interval '30 days') then return null; end if;
  -- Tope global: 30 pruebas por día.
  if (select count(*) from pruebas where inicio > now() - interval '1 day') >= 30 then return null; end if;
  insert into pruebas (ip_hash) values (p_ip) returning id into nuevo;
  return nuevo;
end $$;

-- Vigente: 5 minutos de llamada y unos minutos más para el resumen.
create or replace function public.prueba_vigente(p_id uuid)
returns boolean language sql security definer set search_path = public as $$
  select exists (select 1 from pruebas where id = p_id and inicio > now() - interval '8 minutes');
$$;

grant execute on function public.iniciar_prueba(text) to anon, authenticated;
grant execute on function public.prueba_vigente(uuid) to anon, authenticated;
