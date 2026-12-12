"use client";

import { useEffect, useRef, useState } from "react";
import { descargarMarkdown } from "@/lib/markdown";
import Link from "next/link";
import { BarraNavegacion } from "@/components/BarraNavegacion";
import { etapaPorId } from "@/lib/embudo";
import { borrarLlamada, leerLlamadas, reloj, type LlamadaGuardada } from "@/lib/llamadas";

// Estudio: revisar llamadas pasadas. Lista a la izquierda; al abrir una, la
// transcripción por persona con sus "capítulos" (las tarjetas que salieron) y,
// a la derecha, los datos que se sacaron, las tareas y el coach.

function fechaCorta(iso: string) {
  return new Date(iso).toLocaleString("es-PA", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

export default function Estudio() {
  const [llamadas, setLlamadas] = useState<LlamadaGuardada[]>([]);
  const [cargado, setCargado] = useState(false);
  const [elegida, setElegida] = useState<string | null>(null);
  const [vista, setVista] = useState<"transcripcion" | "tarjetas">("transcripcion");
  const [copiado, setCopiado] = useState(false);
  const [falla, setFalla] = useState<string | null>(null);
  const lista = useRef<HTMLDivElement>(null);

  useEffect(() => {
    leerLlamadas()
      .then((todas) => {
        setLlamadas(todas);
        const pedida = new URLSearchParams(location.search).get("llamada");
        setElegida(todas.find((x) => x.id === pedida)?.id ?? todas[0]?.id ?? null);
      })
      .catch((e: Error) => setFalla(e.message))
      .finally(() => setCargado(true));
  }, []);

  const ll = llamadas.find((x) => x.id === elegida) ?? null;

  function irA(t: number) {
    const el = lista.current?.querySelector<HTMLElement>(`[data-t="${t}"]`) ??
      [...(lista.current?.querySelectorAll<HTMLElement>("[data-t]") ?? [])].find((e) => Number(e.dataset.t) >= t);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function copiar() {
    if (!ll) return;
    const r = ll.resumen;
    const texto = [
      `Llamada con ${ll.cliente} · ${fechaCorta(ll.fecha)} · ${reloj(ll.duracion)}`,
      r ? `\n${r.resumen}` : "",
      r ? `\nBusca: ${r.datosCliente.busca}\nPresupuesto: ${r.datosCliente.presupuesto}\nPago: ${r.datosCliente.pago}` : "",
      r?.tareas.length ? `\nTareas:\n${r.tareas.map((t) => `- ${t.tarea} (${t.cuando})`).join("\n")}` : "",
    ].join("\n");
    await navigator.clipboard.writeText(texto.trim());
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  }

  async function borrar() {
    if (!ll || !confirm(`¿Borrar la llamada con ${ll.cliente}? No se puede deshacer.`)) return;
    try {
      await borrarLlamada(ll.id);
    } catch (e) {
      setFalla((e as Error).message);
      return;
    }
    const resto = llamadas.filter((x) => x.id !== ll.id);
    setLlamadas(resto);
    setElegida(resto[0]?.id ?? null);
  }

  return (
    <main className="min-h-dvh bg-fondo p-3 text-zinc-900 lg:h-dvh lg:overflow-hidden">
      <div className="flex h-full flex-col gap-3 lg:flex-row">
        <BarraNavegacion activa="estudio" />

        <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[300px_minmax(0,1fr)_320px]">
          {/* Lista de llamadas */}
          <section className="flex min-h-[180px] flex-col rounded-3xl bg-white p-4 lg:min-h-0">
            <div className="flex items-center justify-between px-1">
              <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium">Estudio</span>
              <span className="text-xs text-zinc-400">{llamadas.length} llamadas</span>
            </div>
            <div className="mt-3 min-h-0 flex-1 space-y-2 overflow-auto pr-1">
              {!cargado && [0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-zinc-100" />)}
              {falla && <p className="rounded-2xl bg-zinc-50 p-3 text-xs text-zinc-700">⚠ {falla}</p>}
              {cargado && !falla && llamadas.length === 0 && (
                <div className="rounded-2xl bg-zinc-50 p-4 text-sm text-zinc-500">
                  Todavía no hay llamadas. Cada llamada se guarda aquí al colgar.
                  <Link href="/llamada" className="mt-3 block rounded-full bg-black px-4 py-2 text-center font-medium text-white">
                    Ir a una llamada
                  </Link>
                </div>
              )}
              {llamadas.map((x) => {
                const activa = x.id === elegida;
                return (
                  <button
                    key={x.id}
                    onClick={() => setElegida(x.id)}
                    className={`anim-toque w-full rounded-2xl p-4 text-left transition-colors ${activa ? "bg-black text-white" : "bg-zinc-50 hover:bg-zinc-100"}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${activa ? "bg-white text-black" : "bg-zinc-200"}`}>
                        {x.cliente[0]}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{x.cliente}</p>
                        <p className={`truncate text-xs ${activa ? "text-zinc-400" : "text-zinc-500"}`}>{x.propiedad}</p>
                      </div>
                      {x.resumen && <span className="text-lg font-semibold">{x.resumen.coach.nota}</span>}
                    </div>
                    <div className={`mt-3 flex gap-2 text-xs ${activa ? "text-zinc-300" : "text-zinc-500"}`}>
                      <span className={`rounded-full px-2 py-0.5 ${activa ? "bg-zinc-800" : "bg-white"}`}>{etapaPorId(x.etapa).nombre}</span>
                      <span className={`rounded-full px-2 py-0.5 ${activa ? "bg-zinc-800" : "bg-white"}`}>{reloj(x.duracion)}</span>
                      <span className="ml-auto py-0.5">{fechaCorta(x.fecha)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Detalle: capítulos + transcripción */}
          <section className="flex min-h-[240px] flex-col rounded-3xl bg-white p-5 sm:p-6 lg:min-h-0">
            {!ll ? (
              <p className="m-auto text-zinc-400">{cargado ? "Elige una llamada para revisarla." : ""}</p>
            ) : (
              <>
                <div key={ll.id} className="anim-linea flex flex-wrap items-start gap-3">
                  <div>
                    <h1 className="text-2xl font-semibold tracking-tight">{ll.cliente} · {etapaPorId(ll.etapa).nombre}</h1>
                    <p className="text-sm text-zinc-500">{fechaCorta(ll.fecha)} · {reloj(ll.duracion)} · {ll.propiedad}</p>
                  </div>
                  <div className="ml-auto flex flex-wrap gap-2">
                    <button onClick={() => void copiar()} className="rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium hover:bg-zinc-50">
                      {copiado ? "Copiado ✓" : "Copiar resumen"}
                    </button>
                    <button onClick={() => descargarMarkdown(ll)} className="rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium hover:bg-zinc-50">
                      Descargar .md
                    </button>
                    <button onClick={() => void borrar()} className="rounded-full border border-zinc-200 px-4 py-2 text-sm text-zinc-500 hover:bg-zinc-50">
                      Borrar
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex gap-1 border-b border-zinc-100 pb-3 text-sm">
                  {([["transcripcion", "Transcripción"], ["tarjetas", `Tarjetas de la IA (${ll.tarjetas.length})`]] as const).map(([id, nombre]) => (
                    <button
                      key={id}
                      onClick={() => setVista(id)}
                      className={`rounded-full px-4 py-1.5 font-medium ${vista === id ? "bg-black text-white" : "text-zinc-500 hover:bg-zinc-100"}`}
                    >
                      {nombre}
                    </button>
                  ))}
                </div>

                {vista === "transcripcion" ? (
                  <div className="mt-4 grid min-h-0 flex-1 gap-6 md:grid-cols-[170px_minmax(0,1fr)]">
                    <ol className="space-y-1 text-sm">
                      {ll.tarjetas.map((c, i) => (
                        <li key={i}>
                          <button onClick={() => irA(c.t)} className="flex w-full justify-between gap-2 rounded-xl px-3 py-1.5 text-left hover:bg-zinc-100">
                            <span className="truncate">{c.titulo}</span>
                            <span className="text-zinc-400">{reloj(c.t)}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                    <div ref={lista} className="min-h-0 space-y-5 overflow-auto pr-2">
                      {ll.lineas.map((l, i) => (
                        <div key={i} data-t={l.t} className="flex gap-3">
                          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${l.quien === "broker" ? "bg-black text-white" : "bg-zinc-200"}`}>
                            {l.quien === "broker" ? "Tú" : ll.cliente[0]}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium">
                              {l.quien === "broker" ? "Tú" : ll.cliente} <span className="ml-1 font-normal text-zinc-400">{reloj(l.t)}</span>
                            </p>
                            <p className="mt-1 inline-block rounded-2xl border border-zinc-200 px-3 py-2 text-sm text-zinc-700">{l.texto}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 min-h-0 flex-1 space-y-3 overflow-auto pr-2">
                    {ll.tarjetas.map((c, i) => (
                      <div key={i} className="rounded-2xl border border-zinc-200 p-4">
                        <div className="flex items-center justify-between text-xs text-zinc-400">
                          <span>{reloj(c.t)}</span>
                          {c.msVoz !== null && <span>{(c.msVoz / 1000).toFixed(2)} s</span>}
                        </div>
                        <p className="mt-1 font-semibold">{c.titulo}</p>
                        <p className="mt-1 text-sm text-zinc-600">{c.guion}</p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>

          {/* Datos sacados, tareas y coach */}
          <aside className="flex min-h-[300px] flex-col gap-3 lg:min-h-0">
            <section className="rounded-3xl bg-white p-5">
              <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium">Datos del cliente</span>
              {ll?.resumen ? (
                <dl className="mt-4 space-y-3 text-sm">
                  {[
                    ["Busca", ll.resumen.datosCliente.busca],
                    ["Presupuesto", ll.resumen.datosCliente.presupuesto],
                    ["Pago", ll.resumen.datosCliente.pago],
                    ["Siguiente etapa", etapaPorId(ll.resumen.siguienteEtapa).nombre],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs text-zinc-500">{k}</dt>
                      <dd className="font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-4 text-sm text-zinc-400">{ll ? "Esta llamada no tiene resumen." : "—"}</p>
              )}
            </section>

            <section className="min-h-0 flex-1 overflow-auto rounded-3xl bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium">Resumen y tareas</span>
                {ll?.resumen && <span className="text-2xl font-semibold">{ll.resumen.coach.nota}<span className="text-sm text-zinc-400">/10</span></span>}
              </div>
              {ll?.resumen && (
                <div className="mt-4 space-y-4 text-sm">
                  <p className="text-zinc-600">{ll.resumen.resumen}</p>
                  <ul className="space-y-2">
                    {ll.resumen.tareas.map((t, i) => (
                      <li key={i} className="flex items-start gap-3 rounded-2xl border border-zinc-200 p-3">
                        <input type="checkbox" className="mt-0.5 accent-black" />
                        <span className="flex-1">{t.tarea}</span>
                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500">{t.cuando}</span>
                      </li>
                    ))}
                  </ul>
                  <ul className="space-y-1.5 rounded-2xl bg-zinc-50 p-3">
                    {ll.resumen.coach.bien.map((b, i) => <li key={`b${i}`} className="flex gap-2"><span>＋</span>{b}</li>)}
                    {ll.resumen.coach.corregir.map((c, i) => <li key={`c${i}`} className="flex gap-2 text-zinc-600"><span>→</span>{c}</li>)}
                  </ul>
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
