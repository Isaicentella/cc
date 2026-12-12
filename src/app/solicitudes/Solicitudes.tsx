"use client";

import { useState } from "react";
import { BarraNavegacion } from "@/components/BarraNavegacion";
import { supabaseNavegador } from "@/lib/supabase/navegador";

export type Solicitud = {
  id: string;
  creada: string;
  nombre: string;
  correo: string;
  telefono: string | null;
  agencia: string | null;
  llamadas: string | null;
  mensaje: string | null;
  estado: "pendiente" | "aprobada" | "rechazada";
};

const ETIQUETA = { pendiente: "Pendiente", aprobada: "Con acceso", rechazada: "Rechazada" } as const;
const fecha = (iso: string) => new Date(iso).toLocaleDateString("es-PA", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const campo = "rounded-2xl border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-ocean";

export function Solicitudes({ iniciales }: { iniciales: Solicitud[] }) {
  const [lista, setLista] = useState(iniciales);
  const [filtro, setFiltro] = useState<"pendiente" | "todas">("pendiente");
  const [nuevo, setNuevo] = useState({ nombre: "", correo: "" });
  const [falla, setFalla] = useState<string | null>(null);

  async function recargar() {
    const { data } = await supabaseNavegador().rpc("listar_solicitudes");
    if (data) setLista(data as Solicitud[]);
  }

  async function revisar(id: string, estado: Solicitud["estado"]) {
    setFalla(null);
    const { error } = await supabaseNavegador().rpc("revisar_solicitud", { p_id: id, p_estado: estado });
    if (error) setFalla("No se pudo guardar el cambio.");
    else setLista((l) => l.map((s) => (s.id === id ? { ...s, estado } : s)));
  }

  async function darAcceso(e: React.FormEvent) {
    e.preventDefault();
    setFalla(null);
    const { error } = await supabaseNavegador().rpc("dar_acceso", { p_nombre: nuevo.nombre, p_correo: nuevo.correo });
    if (error) setFalla("No se pudo dar el acceso. Revisa el correo.");
    else {
      setNuevo({ nombre: "", correo: "" });
      await recargar();
    }
  }

  const pendientes = lista.filter((s) => s.estado === "pendiente").length;
  const vistas = filtro === "pendiente" ? lista.filter((s) => s.estado === "pendiente") : lista;

  return (
    <main className="min-h-dvh bg-fondo p-3 text-zinc-900 lg:h-dvh lg:overflow-hidden">
      <div className="flex h-full flex-col gap-3 lg:flex-row">
        <BarraNavegacion />
        <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="flex min-h-0 flex-col rounded-3xl bg-white p-6">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">Beta privada</p>
                <h1 className="mt-2 font-serif text-4xl">Solicitudes</h1>
                <p className="mt-1 text-sm text-zinc-500">
                  {pendientes === 0 ? "No hay solicitudes pendientes." : `${pendientes} ${pendientes === 1 ? "solicitud pendiente" : "solicitudes pendientes"}.`}
                </p>
              </div>
              <div className="ml-auto flex rounded-full bg-zinc-100 p-1 text-sm">
                {(["pendiente", "todas"] as const).map((f) => (
                  <button key={f} onClick={() => setFiltro(f)} className={`rounded-full px-4 py-1.5 ${filtro === f ? "bg-white shadow-sm" : "text-zinc-500"}`}>
                    {f === "pendiente" ? "Pendientes" : "Todas"}
                  </button>
                ))}
              </div>
            </div>
            {falla && <p className="mt-4 rounded-2xl bg-zinc-100 p-3 text-xs text-zinc-700">⚠ {falla}</p>}
            <ul className="mt-6 min-h-0 flex-1 space-y-3 overflow-auto pr-1">
              {vistas.length === 0 && <li className="text-sm text-zinc-400">Nada por aquí.</li>}
              {vistas.map((s) => (
                <li key={s.id} className="anim-linea rounded-2xl border border-zinc-200 p-4">
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-0">
                      <p className="font-medium">{s.nombre}</p>
                      <p className="text-sm text-zinc-500">
                        {s.correo}
                        {s.telefono ? ` · ${s.telefono}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
                        {[s.agencia, s.llamadas ? `${s.llamadas} llamadas por semana` : null, fecha(s.creada)].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <span className="ml-auto rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600">{ETIQUETA[s.estado]}</span>
                  </div>
                  {s.mensaje && <p className="mt-3 rounded-xl bg-zinc-50 p-3 text-sm text-zinc-600">«{s.mensaje}»</p>}
                  <div className="mt-3 flex gap-2">
                    {s.estado !== "aprobada" && (
                      <button onClick={() => void revisar(s.id, "aprobada")} className="anim-toque rounded-full bg-ocean px-4 py-1.5 text-xs font-semibold text-cream">
                        Dar acceso
                      </button>
                    )}
                    {s.estado !== "rechazada" && (
                      <button onClick={() => void revisar(s.id, "rechazada")} className="rounded-full border border-zinc-200 px-4 py-1.5 text-xs text-zinc-500 hover:bg-zinc-50">
                        {s.estado === "aprobada" ? "Quitar acceso" : "Rechazar"}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <aside className="flex flex-col gap-3">
            <form onSubmit={darAcceso} className="rounded-3xl bg-white p-6">
              <h2 className="font-medium">Dar acceso directo</h2>
              <p className="mt-1 text-sm text-zinc-500">Para alguien que invitas tú, sin que llene la solicitud.</p>
              <input required placeholder="Nombre" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} className={`${campo} mt-4 w-full`} />
              <input required type="email" placeholder="Correo" value={nuevo.correo} onChange={(e) => setNuevo({ ...nuevo, correo: e.target.value })} className={`${campo} mt-2 w-full`} />
              <button className="anim-toque mt-3 w-full rounded-2xl bg-ocean py-2.5 text-sm font-semibold text-cream">Dar acceso</button>
            </form>
            <div className="rounded-3xl bg-white p-6 text-sm text-zinc-500">
              <h2 className="font-medium text-zinc-900">Cómo funciona</h2>
              <p className="mt-2">Quien tiene acceso entra en «Entrar» con ese mismo correo, con Google o con un enlace. CC no le avisa solo: avísale tú.</p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
