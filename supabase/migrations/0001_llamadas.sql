-- Llamadas guardadas para Estudio. Cada broker ve y cambia solo las suyas.
-- No se guarda audio: solo transcripción, tarjetas y resumen.
create table public.llamadas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  fecha timestamptz not null default now(),
  duracion integer not null default 0,
  cliente text not null,
  propiedad text not null default '',
  etapa text not null,
  lineas jsonb not null default '[]'::jsonb,
  tarjetas jsonb not null default '[]'::jsonb,
  resumen jsonb,
  creada timestamptz not null default now()
);

create index llamadas_user_fecha on public.llamadas (user_id, fecha desc);

alter table public.llamadas enable row level security;

create policy "ver mis llamadas" on public.llamadas
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "guardar mis llamadas" on public.llamadas
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "cambiar mis llamadas" on public.llamadas
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "borrar mis llamadas" on public.llamadas
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Nadie sin sesión puede tocar la tabla.
revoke all on public.llamadas from anon;
