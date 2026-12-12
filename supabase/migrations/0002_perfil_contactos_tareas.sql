-- Perfil del broker (onboarding), contactos y tareas. Cada broker ve solo lo suyo.
create table public.perfiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  nombre text not null default '',
  agencia text not null default '',
  zona text not null default '',
  enfoque text not null default '',
  estilo text not null default 'cercano',
  listo boolean not null default false,
  creado timestamptz not null default now()
);

create table public.contactos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nombre text not null,
  telefono text not null default '',
  origen text not null default '',
  etapa text not null default 'onboarding',
  busca text not null default 'Por descubrir',
  presupuesto text not null default 'Por descubrir',
  pago text not null default 'Por descubrir',
  notas jsonb not null default '[]'::jsonb,
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
create index contactos_user on public.contactos (user_id, actualizado desc);

alter table public.llamadas add column contacto_id uuid references public.contactos (id) on delete set null;
create index llamadas_contacto on public.llamadas (contacto_id);

create table public.tareas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  contacto_id uuid references public.contactos (id) on delete cascade,
  llamada_id uuid references public.llamadas (id) on delete set null,
  tarea text not null,
  cuando text not null default '',
  hecha boolean not null default false,
  creada timestamptz not null default now()
);
create index tareas_user on public.tareas (user_id, hecha, creada desc);
create index tareas_contacto on public.tareas (contacto_id);
create index tareas_llamada on public.tareas (llamada_id);

alter table public.perfiles enable row level security;
alter table public.contactos enable row level security;
alter table public.tareas enable row level security;

create policy "mi perfil" on public.perfiles for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "mis contactos" on public.contactos for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "mis tareas" on public.tareas for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.perfiles, public.contactos, public.tareas from anon;
