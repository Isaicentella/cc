"use client";

import { useEffect, useRef, useState } from "react";

// Demo animada de la landing: el recorrido de una llamada con CC, en cinco
// escenas que avanzan solas (y se pueden tocar). Solo corre cuando se ve en
// pantalla. Sin JavaScript se ve la primera escena completa.

const ESCENAS = [
  { id: "ficha", corto: "Entra la llamada", texto: "CC abre el registro del cliente y te dice qué datos pedir." },
  { id: "escucha", corto: "Escucha la llamada", texto: "La llamada se escribe en vivo, separada entre tú y el cliente." },
  { id: "responde", corto: "Responde al instante", texto: "La solución, las palabras exactas y en qué paso del caso vas." },
  { id: "tareas", corto: "Registra todo", texto: "Los datos del cliente y las tareas se anotan solos." },
  { id: "historial", corto: "Reporte de la llamada", texto: "Resumen, cómo se resolvió y la transcripción completa." },
] as const;

const DURACION = 5000; // cada escena dura 5 segundos y pasa sola

const Etiqueta = ({ children, oscuro = false }: { children: React.ReactNode; oscuro?: boolean }) => (
  <span className={`font-mono text-[10px] uppercase tracking-wider ${oscuro ? "text-beige" : "text-zinc-500"}`}>{children}</span>
);

function Fila({ a, b }: { a: string; b: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-zinc-200 py-2 text-sm last:border-0">
      <span className="text-zinc-500">{a}</span>
      <span className="text-right font-medium">{b}</span>
    </div>
  );
}

/** Cada hijo entra con un pequeño escalón. */
function Escalon({ i, children, className = "" }: { i: number; children: React.ReactNode; className?: string }) {
  return (
    <div className={`dl-entra ${className}`} style={{ animationDelay: `${i * 320}ms` }}>
      {children}
    </div>
  );
}

function Pantalla({ escena }: { escena: number }) {
  switch (ESCENAS[escena].id) {
    case "ficha":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <Escalon i={0} className="rounded-2xl bg-white p-4">
            <Etiqueta>Registro del cliente</Etiqueta>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream font-semibold">C</span>
              <div>
                <p className="font-medium">Cliente nuevo</p>
                <p className="text-xs text-zinc-500">Llamada entrante</p>
              </div>
            </div>
            <div className="mt-3">
              <Fila a="Nombre" b="Por pedir" />
              <Fila a="Número de cuenta" b="Por pedir" />
              <Fila a="Problema" b="Por descubrir" />
            </div>
          </Escalon>
          <Escalon i={1} className="rounded-2xl bg-white p-4">
            <Etiqueta>Pídele estos datos</Etiqueta>
            <div className="mt-3 space-y-2 text-sm">
              {["Su nombre", "Su número de cuenta", "Qué está pasando y desde cuándo"].map((t) => (
                <div key={t} className="flex items-center gap-2.5 rounded-xl border border-zinc-200 px-3 py-2.5">
                  <span className="h-4 w-4 rounded-full border border-zinc-300" />
                  {t}
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-zinc-500">Tú los preguntas. CC los escribe.</p>
          </Escalon>
        </div>
      );
    case "escucha":
      return (
        <div className="rounded-2xl bg-white p-4">
          <div className="flex items-center gap-2">
            <span className="lx-late inline-block h-2 w-2 rounded-full bg-ocean text-ocean" />
            <Etiqueta>Transcripción en vivo</Etiqueta>
            <span className="lx-onda ml-auto flex items-center gap-[3px] text-ocean">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}
            </span>
          </div>
          <div className="mt-4 space-y-2.5 text-sm">
            <Escalon i={0} className="max-w-[85%] rounded-2xl rounded-tl-md bg-zinc-100 px-3.5 py-2.5">
              <Etiqueta>Cliente</Etiqueta>
              <p className="mt-0.5">Llevo dos días sin internet y nadie me resuelve.</p>
            </Escalon>
            <Escalon i={1} className="ml-auto max-w-[85%] rounded-2xl rounded-tr-md bg-ocean px-3.5 py-2.5 text-cream">
              <Etiqueta oscuro>Tú</Etiqueta>
              <p className="mt-0.5">Lo siento mucho, lo vamos a resolver ahora. ¿Qué ha probado hasta ahora?</p>
            </Escalon>
            <Escalon i={2} className="max-w-[85%] rounded-2xl rounded-tl-md bg-zinc-100 px-3.5 py-2.5">
              <Etiqueta>Cliente</Etiqueta>
              <p className="mt-0.5">Ya reinicié el módem tres veces.</p>
            </Escalon>
          </div>
        </div>
      );
    case "responde":
      return (
        <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr]">
          <Escalon i={0} className="rounded-2xl bg-ocean p-5 text-cream">
            <Etiqueta oscuro>Respuesta</Etiqueta>
            <p className="mt-3 font-serif text-2xl leading-snug">Revisar la línea desde aquí</p>
            <p className="mt-2 text-sm text-cream/85">«Gracias por intentarlo, eso me ayuda. Voy a revisar su línea desde aquí. ¿Me confirma si la luz de internet del módem está en rojo?»</p>
            <ul className="mt-3 flex flex-wrap gap-1.5 text-xs">
              {["Revisión remota", "Luz roja: cambiar equipo", "Ya reinició el módem"].map((p) => (
                <li key={p} className="flex items-center gap-1.5 rounded-full bg-cream/15 px-2.5 py-1"><span className="h-1 w-1 rounded-full bg-cream" />{p}</li>
              ))}
            </ul>
          </Escalon>
          <Escalon i={1} className="rounded-2xl bg-white p-4">
            <Etiqueta>Pasos del caso</Etiqueta>
            <ol className="mt-3 space-y-1.5 text-sm">
              {["Saludar y calmar", "Pedir los datos", "Entender el problema", "Probar la solución", "Cerrar el caso"].map((p, i) => (
                <li key={p} className={`flex items-center gap-2 rounded-lg px-2 py-1 ${i === 3 ? "dl-paso bg-cream font-medium" : i < 3 ? "text-zinc-400 line-through" : ""}`}>
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] ${i < 3 ? "border-ocean bg-ocean text-cream" : "border-zinc-300"}`}>{i < 3 ? "✓" : i + 1}</span>
                  {p}
                </li>
              ))}
            </ol>
          </Escalon>
        </div>
      );
    case "tareas":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-white p-4">
            <Etiqueta>Tareas</Etiqueta>
            <div className="mt-3 space-y-2 text-sm">
              {["Enviar el número de caso", "Mandar técnico si sigue igual", "Llamar mañana para confirmar"].map((t, i) => (
                <Escalon key={t} i={i} className="flex items-center gap-2.5 rounded-xl border border-zinc-200 px-3 py-2.5">
                  <span className="dl-check flex h-5 w-5 items-center justify-center rounded-full bg-ocean text-[10px] text-cream" style={{ animationDelay: `${i * 320 + 250}ms` }}>✓</span>
                  {t}
                </Escalon>
              ))}
            </div>
          </div>
          <Escalon i={1} className="rounded-2xl bg-white p-4">
            <Etiqueta>Registro del cliente · al día</Etiqueta>
            <div className="mt-3">
              <Fila a="Problema" b="Sin internet hace 2 días" />
              <Fila a="Ya probó" b="Reiniciar el módem" />
              <Fila a="Estado" b="En revisión" />
            </div>
          </Escalon>
        </div>
      );
    default:
      return (
        <div className="grid gap-3 sm:grid-cols-[1fr_1.3fr]">
          <div className="space-y-2">
            {["Hoy", "Ayer", "Esta semana"].map((d, i) => (
              <Escalon key={d} i={i} className={`flex items-center gap-3 rounded-2xl p-3 ${i === 0 ? "bg-ocean text-cream" : "bg-white"}`}>
                <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${i === 0 ? "bg-cream text-ocean" : "bg-cream"}`}>C</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">Caso · {d}</p>
                  <p className={`text-xs ${i === 0 ? "text-cream/70" : "text-zinc-500"}`}>{["Sin internet", "Cambio de plan", "Factura duplicada"][i]}</p>
                </div>
                <span className="text-xs">{["Resuelto", "Resuelto", "En revisión"][i]}</span>
              </Escalon>
            ))}
          </div>
          <Escalon i={1} className="rounded-2xl bg-white p-4">
            <Etiqueta>Reporte</Etiqueta>
            <p className="mt-2 text-sm">Sin internet hace 2 días. Ya había reiniciado el módem. Se revisó la línea en remoto y se cambió el equipo.</p>
            <p className="mt-2 text-sm"><b>Cómo se resolvió:</b> cambio de módem por luz roja.</p>
            <div className="mt-3 border-t border-zinc-200 pt-3">
              <Etiqueta>Transcripción</Etiqueta>
              <div className="mt-2 space-y-1 text-xs text-zinc-600">
                <p><b className="text-zinc-900">Cliente:</b> Llevo dos días sin internet y nadie me resuelve.</p>
                <p><b className="text-zinc-900">Tú:</b> Lo siento mucho, lo vamos a resolver ahora.</p>
                <p className="text-zinc-400">…</p>
              </div>
            </div>
          </Escalon>
        </div>
      );
  }
}

export function DemoLlamada() {
  const [escena, setEscena] = useState(0);
  const [visible, setVisible] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLOListElement>(null);

  // En teléfono los pasos van en una fila que se desliza: el paso activo se mantiene a la vista.
  useEffect(() => {
    const ol = lista.current;
    const li = ol?.children[escena] as HTMLElement | undefined;
    if (!ol || !li || ol.scrollWidth <= ol.clientWidth) return;
    ol.scrollTo({ left: li.offsetLeft - ol.offsetLeft - 8, behavior: "smooth" });
  }, [escena]);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => setEscena((e) => (e + 1) % ESCENAS.length), DURACION);
    return () => clearTimeout(t);
  }, [visible, escena]);

  return (
    <div ref={caja} className="grid gap-6 lg:grid-cols-[320px_1fr] lg:gap-10">
      {/* Pasos */}
      <ol ref={lista} className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-col lg:overflow-visible">
        {ESCENAS.map((e, i) => {
          const activa = i === escena;
          return (
            <li key={e.id} className="shrink-0 lg:shrink">
              <button
                type="button"
                onClick={() => setEscena(i)}
                aria-current={activa ? "step" : undefined}
                className={`anim-toque relative w-full overflow-hidden rounded-2xl px-4 py-3 text-left transition-colors duration-300 ${activa ? "bg-ocean text-cream" : "bg-cream/0 text-zinc-500 hover:bg-white/60"}`}
              >
                <span className="flex items-center gap-3">
                  <span className={`font-mono text-xs ${activa ? "text-beige" : "text-zinc-400"}`}>0{i + 1}</span>
                  <span className="whitespace-nowrap font-medium lg:whitespace-normal">{e.corto}</span>
                </span>
                <span className={`mt-1 hidden pl-8 text-sm lg:block ${activa ? "text-cream/70" : "text-zinc-400"}`}>{e.texto}</span>
                {activa && visible && <span key={escena} className="dl-barra absolute inset-x-0 bottom-0 h-0.5 origin-left bg-beige" style={{ animationDuration: `${DURACION}ms` }} />}
              </button>
            </li>
          );
        })}
      </ol>

      {/* Ventana de la app */}
      <div className="flex flex-col rounded-[1.75rem] bg-zinc-200/70 p-2 shadow-[0_30px_80px_-40px_rgb(44_54_90/.6)]">
        <div className="flex items-center gap-1.5 px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          <span className="ml-3 font-mono text-[11px] text-zinc-500">CC · {ESCENAS[escena].corto}</span>
        </div>
        <div key={escena} className="flex min-h-[300px] flex-1 flex-col justify-center rounded-[1.4rem] bg-[#f7f4ef] p-3 sm:p-4">
          <Pantalla escena={escena} />
        </div>
        <p className="px-3 pb-1 pt-3 text-sm text-zinc-600 lg:hidden">{ESCENAS[escena].texto}</p>
      </div>
    </div>
  );
}
