"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseNavegador } from "@/lib/supabase/navegador";
import { BarraNavegacion } from "@/components/BarraNavegacion";
import { etapaPorId, EMBUDO } from "@/lib/embudo";
import { leerLlamadas, reloj, type LlamadaGuardada } from "@/lib/llamadas";
import {
  crearContacto,
  leerContactos,
  leerTareasPendientes,
  marcarTarea,
  type Contacto,
  type Perfil,
  type Tarea,
} from "@/lib/datos";

// Inicio: lo primero que ve el broker. Arriba el saludo y sus números; abajo
// tareas pendientes por cliente, contactos e historial de llamadas.

function fechaCorta(iso: string) {
  return new Date(iso).toLocaleString("es-PA", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

function saludo() {
  const h = new Date().getHours();
  return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
}

function Panel({ titulo, extra, children, className = "" }: { titulo: string; extra?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`flex min-h-[320px] flex-col rounded-3xl bg-white p-5 lg:min-h-0 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium">{titulo}</span>
        {extra}
      </div>
      <div className="mt-4 min-h-0 flex-1 overflow-auto pr-1">{children}</div>
    </section>
  );
}

function Esqueleto() {
  return (
    <div className="space-y-2">
      {[0, 1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-2xl bg-zinc-100" />)}
    </div>
  );
}

function Vacio({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl bg-zinc-50 p-4 text-sm text-zinc-500">{children}</p>;
}

export default function Inicio({ perfil }: { perfil: Perfil }) {
  const router = useRouter();
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [llamadas, setLlamadas] = useState<(LlamadaGuardada & { contacto_id?: string | null })[]>([]);
  const [cargado, setCargado] = useState(false);
  const [falla, setFalla] = useState<string | null>(null);
  const [buscar, setBuscar] = useState("");
  const [nuevo, setNuevo] = useState<{ nombre: string; telefono: string; origen: string } | null>(null);
  const [eligiendo, setEligiendo] = useState(false);
  const [ahora, setAhora] = useState(0);

  useEffect(() => {
    Promise.all([leerContactos(), leerTareasPendientes(), leerLlamadas()])
      .then(([c, t, l]) => {
        setContactos(c);
        setTareas(t);
        setLlamadas(l);
        setAhora(Date.now());
      })
      .catch((e: Error) => setFalla(e.message))
      .finally(() => setCargado(true));
  }, []);

  // Recuerda a la persona en este dispositivo para saludarla al volver a entrar.
  useEffect(() => {
    void supabaseNavegador().auth.getUser().then(({ data }) => {
      if (data.user?.email) localStorage.setItem("cc-usuario", JSON.stringify({ nombre: perfil.nombre.split(" ")[0], correo: data.user.email }));
    });
  }, [perfil.nombre]);

  const porId = useMemo(() => new Map(contactos.map((c) => [c.id, c])), [contactos]);
  const filtrados = contactos.filter((c) => `${c.nombre} ${c.telefono} ${c.busca}`.toLowerCase().includes(buscar.toLowerCase()));
  const tareasPorCliente = useMemo(() => {
    const grupos = new Map<string, Tarea[]>();
    for (const t of tareas) {
      const k = t.contacto_id ?? "sin";
      grupos.set(k, [...(grupos.get(k) ?? []), t]);
    }
    return [...grupos.entries()];
  }, [tareas]);
  const semana = llamadas.filter((l) => ahora - new Date(l.fecha).getTime() < 7 * 864e5);
  const notas = llamadas.filter((l) => l.resumen).map((l) => l.resumen!.coach.nota);
  const promedio = notas.length ? (notas.reduce((a, b) => a + b, 0) / notas.length).toFixed(1) : "—";

  async function completar(t: Tarea) {
    setTareas((ts) => ts.filter((x) => x.id !== t.id)); // optimista
    try {
      await marcarTarea(t.id, true);
    } catch (e) {
      setTareas((ts) => [t, ...ts]);
      setFalla((e as Error).message);
    }
  }

  async function guardarNuevo(e: React.FormEvent) {
    e.preventDefault();
    if (!nuevo?.nombre.trim()) return;
    try {
      const c = await crearContacto({ ...nuevo, nombre: nuevo.nombre.trim() });
      setContactos((cs) => [c, ...cs]);
      setNuevo(null);
    } catch (err) {
      setFalla((err as Error).message);
    }
  }

  return (
    <main className="min-h-dvh bg-fondo p-3 text-zinc-900 lg:h-dvh lg:overflow-hidden">
      <div className="flex h-full flex-col gap-3 lg:flex-row">
        <BarraNavegacion activa="inicio" />

        <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-3 lg:grid-rows-[auto_minmax(0,1fr)]">
          {/* Saludo y números */}
          <section className="flex flex-wrap items-end gap-6 rounded-3xl bg-black p-6 text-white lg:col-span-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-zinc-400 first-letter:uppercase">
                {new Date().toLocaleDateString("es-PA", { weekday: "long", day: "numeric", month: "long" })}
              </p>
              <h1 className="mt-1 font-serif text-5xl">
                {saludo()}, {perfil.nombre.split(" ")[0]}
              </h1>
              <p className="mt-2 text-sm text-zinc-400">Recuerda: algo en común y un cumplido sincero. CC hace el resto.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                [tareas.length, "Tareas pendientes"],
                [semana.length, "Llamadas esta semana"],
                [contactos.length, "Contactos"],
                [promedio, "Nota de tus llamadas"],
              ].map(([n, t]) => (
                <div key={t as string} className="min-w-[110px] rounded-2xl bg-zinc-900 px-4 py-3">
                  <p className="text-2xl font-semibold tabular-nums">{cargado ? n : "·"}</p>
                  <p className="text-xs text-zinc-500">{t}</p>
                </div>
              ))}
            </div>
            <div className="relative">
              <button onClick={() => setEligiendo((v) => !v)} className="anim-toque rounded-2xl bg-white px-6 py-4 font-semibold text-black">
                Nueva llamada
              </button>
              {eligiendo && (
                <div className="anim-linea absolute right-0 top-full z-10 mt-2 w-72 origin-top-right rounded-2xl bg-white p-2 text-zinc-900 shadow-xl">
                  <p className="px-3 py-2 text-xs text-zinc-500">¿A quién vas a llamar?</p>
                  <div className="max-h-64 overflow-auto">
                    {contactos.map((c) => (
                      <button key={c.id} onClick={() => router.push(`/llamada?contacto=${c.id}`)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-zinc-100">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold">{c.nombre[0]}</span>
                        <span className="flex-1 truncate">{c.nombre}</span>
                        <span className="text-xs text-zinc-400">{etapaPorId(c.etapa).nombre}</span>
                      </button>
                    ))}
                  </div>
                  <Link href="/llamada?entrante=1" className="mt-1 block rounded-xl bg-zinc-100 px-3 py-2 text-sm font-medium hover:bg-zinc-200">
                    Me están llamando
                    <span className="block text-xs font-normal text-zinc-500">CC averigua quién es y crea o usa su ficha</span>
                  </Link>
                  <Link href="/llamada" className="mt-1 block rounded-xl px-3 py-2 text-sm text-zinc-500 hover:bg-zinc-100">
                    Llamada de práctica
                  </Link>
                </div>
              )}
            </div>
          </section>

          {falla && <p className="rounded-2xl bg-white p-3 text-xs text-zinc-700 lg:col-span-3">⚠ {falla}</p>}

          {/* Tareas pendientes por cliente */}
          <Panel titulo="Tareas pendientes" extra={<span className="text-xs text-zinc-400">Por cliente</span>}>
            {!cargado ? <Esqueleto /> : tareas.length === 0 ? (
              <Vacio>Sin tareas pendientes. CC anota aquí las tareas de cada llamada.</Vacio>
            ) : (
              <div className="space-y-4">
                {tareasPorCliente.map(([id, ts]) => {
                  const c = porId.get(id);
                  return (
                    <div key={id} className="anim-linea">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-200 text-[10px] font-semibold">{c?.nombre[0] ?? "·"}</span>
                        {c?.nombre ?? "Sin cliente"}
                        <span className="text-xs font-normal text-zinc-400">{ts.length}</span>
                      </div>
                      <ul className="mt-2 space-y-1.5">
                        {ts.map((t) => (
                          <li key={t.id} className="flex items-start gap-3 rounded-2xl border border-zinc-200 p-3 text-sm">
                            <input type="checkbox" onChange={() => void completar(t)} className="mt-0.5 accent-black" title="Marcar como hecha" />
                            <span className="flex-1">{t.tarea}</span>
                            {t.cuando && <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500">{t.cuando}</span>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>

          {/* Contactos */}
          <Panel
            titulo="Contactos"
            extra={
              <button onClick={() => setNuevo(nuevo ? null : { nombre: "", telefono: "", origen: "" })} className="anim-toque rounded-full bg-black px-3 py-1 text-xs font-medium text-white">
                {nuevo ? "Cancelar" : "+ Nuevo"}
              </button>
            }
          >
            {nuevo && (
              <form onSubmit={guardarNuevo} className="anim-linea mb-3 space-y-2 rounded-2xl bg-zinc-50 p-3">
                <input autoFocus required placeholder="Nombre" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-black" />
                <div className="flex gap-2">
                  <input placeholder="Teléfono" value={nuevo.telefono} onChange={(e) => setNuevo({ ...nuevo, telefono: e.target.value })} className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-black" />
                  <input placeholder="Origen" value={nuevo.origen} onChange={(e) => setNuevo({ ...nuevo, origen: e.target.value })} className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-black" />
                </div>
                <button className="anim-toque w-full rounded-xl bg-black py-2 text-sm font-medium text-white">Guardar contacto</button>
              </form>
            )}
            {contactos.length > 4 && (
              <input placeholder="Buscar…" value={buscar} onChange={(e) => setBuscar(e.target.value)} className="mb-3 w-full rounded-full bg-zinc-100 px-4 py-2 text-sm outline-none" />
            )}
            {!cargado ? <Esqueleto /> : contactos.length === 0 && !nuevo ? (
              <Vacio>Todavía no tienes contactos. Toca «+ Nuevo» para agregar el primero.</Vacio>
            ) : (
              <ul className="space-y-2">
                {filtrados.map((c) => {
                  const pasos = EMBUDO.findIndex((e) => e.id === c.etapa);
                  return (
                    <li key={c.id} className="anim-linea group flex items-center gap-3 rounded-2xl bg-zinc-50 p-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-sm font-semibold">{c.nombre[0]}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{c.nombre}</p>
                        <p className="truncate text-xs text-zinc-500">
                          {etapaPorId(c.etapa).nombre} · {c.busca}
                        </p>
                        <div className="mt-1.5 flex gap-0.5" title={`Etapa ${pasos + 1} de ${EMBUDO.length}`}>
                          {EMBUDO.map((e, i) => <span key={e.id} className={`h-1 flex-1 rounded-full ${i <= pasos ? "bg-black" : "bg-zinc-200"}`} />)}
                        </div>
                      </div>
                      <Link href={`/llamada?contacto=${c.id}`} className="anim-toque rounded-full bg-black px-3 py-1.5 text-xs font-medium text-white">
                        Llamar
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          {/* Historial de llamadas */}
          <Panel titulo="Historial de llamadas" extra={<Link href="/estudio" className="text-xs text-zinc-500 underline">Ver en Estudio</Link>}>
            {!cargado ? <Esqueleto /> : llamadas.length === 0 ? (
              <Vacio>Todavía no hay llamadas. Cada llamada se guarda sola.</Vacio>
            ) : (
              <ul className="space-y-2">
                {llamadas.slice(0, 20).map((l) => (
                  <li key={l.id} className="anim-linea">
                    <Link href={`/estudio?llamada=${l.id}`} className="flex items-center gap-3 rounded-2xl bg-zinc-50 p-3 transition-colors duration-150 hover:bg-zinc-100">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-sm font-semibold">{l.cliente[0]}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{l.cliente}</p>
                        <p className="truncate text-xs text-zinc-500">
                          {etapaPorId(l.etapa).nombre} · {reloj(l.duracion)} · {fechaCorta(l.fecha)}
                        </p>
                      </div>
                      {l.resumen && <span className="text-lg font-semibold tabular-nums">{l.resumen.coach.nota}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </main>
  );
}
