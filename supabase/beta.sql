-- Beta privada de CC: la gente pide acceso y Isai lo aprueba.
-- Las tablas no se leen desde afuera: todo pasa por estas funciones.

create table if not exists public.solicitudes (
  id uuid primary key default gen_random_uuid(),
  creada timestamptz not null default now(),
  nombre text not null check (char_length(nombre) between 1 and 120),
  correo text not null check (char_length(correo) between 3 and 200),
  telefono text check (char_length(telefono) <= 40),
  agencia text check (char_length(agencia) <= 120),
  llamadas text check (char_length(llamadas) <= 40),
  mensaje text check (char_length(mensaje) <= 1000),
  ip_hash text,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aprobada', 'rechazada')),
  revisada timestamptz
);
create unique index if not exists solicitudes_correo_idx on public.solicitudes (lower(correo));
create index if not exists solicitudes_creada_idx on public.solicitudes (creada desc);
alter table public.solicitudes enable row level security;

create table if not exists public.admins (correo text primary key);
alter table public.admins enable row level security;

create or replace function public.correo_sesion()
returns text language sql stable as $$ select lower(coalesce(auth.jwt() ->> 'email', '')) $$;

create or replace function public.es_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where correo = correo_sesion());
$$;

-- ¿La persona con sesión tiene acceso a la beta?
create or replace function public.mi_acceso()
returns boolean language sql stable security definer set search_path = public as $$
  select es_admin() or exists (select 1 from solicitudes where lower(correo) = correo_sesion() and estado = 'aprobada');
$$;

-- Pedir acceso. Devuelve 'ok', 'ya' (ese correo ya pidió) o 'limite'.
create or replace function public.solicitar_acceso(
  p_nombre text, p_correo text, p_telefono text, p_agencia text, p_llamadas text, p_mensaje text, p_ip text
) returns text language plpgsql security definer set search_path = public as $$
begin
  if p_correo !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(trim(coalesce(p_nombre, ''))) = 0 then return 'datos'; end if;
  if exists (select 1 from solicitudes where lower(correo) = lower(trim(p_correo))) then return 'ya'; end if;
  if (select count(*) from solicitudes where ip_hash = p_ip and creada > now() - interval '1 day') >= 5 then return 'limite'; end if;
  if (select count(*) from solicitudes where creada > now() - interval '1 day') >= 200 then return 'limite'; end if;
  insert into solicitudes (nombre, correo, telefono, agencia, llamadas, mensaje, ip_hash)
  values (trim(p_nombre), lower(trim(p_correo)), nullif(trim(p_telefono), ''), nullif(trim(p_agencia), ''),
          nullif(trim(p_llamadas), ''), nullif(trim(p_mensaje), ''), p_ip);
  return 'ok';
end $$;

-- Solo admins: ver, aprobar o rechazar, y dar acceso directo a alguien.
create or replace function public.listar_solicitudes()
returns setof public.solicitudes language plpgsql stable security definer set search_path = public as $$
begin
  if not es_admin() then raise exception 'sin permiso'; end if;
  return query select * from solicitudes order by (estado = 'pendiente') desc, creada desc;
end $$;

create or replace function public.revisar_solicitud(p_id uuid, p_estado text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not es_admin() then raise exception 'sin permiso'; end if;
  update solicitudes set estado = p_estado, revisada = now() where id = p_id;
end $$;

create or replace function public.dar_acceso(p_nombre text, p_correo text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not es_admin() then raise exception 'sin permiso'; end if;
  insert into solicitudes (nombre, correo, estado, revisada) values (trim(p_nombre), lower(trim(p_correo)), 'aprobada', now())
  on conflict (lower(correo)) do update set estado = 'aprobada', revisada = now();
end $$;

revoke all on function public.solicitar_acceso, public.mi_acceso, public.es_admin, public.listar_solicitudes,
  public.revisar_solicitud, public.dar_acceso from public;
grant execute on function public.solicitar_acceso to anon, authenticated;
grant execute on function public.mi_acceso, public.es_admin, public.listar_solicitudes,
  public.revisar_solicitud, public.dar_acceso to authenticated;

-- El primer admin: el correo de Isai (el mismo de ALLOWED_EMAILS).
-- insert into public.admins (correo) values ('<correo de Isai>') on conflict do nothing;
