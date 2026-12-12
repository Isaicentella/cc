"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BarraNavegacion } from "@/components/BarraNavegacion";
import { Tema } from "@/components/Tema";
import { guardarPerfil, type Perfil } from "@/lib/datos";
import { supabaseNavegador } from "@/lib/supabase/navegador";

/** ¿Quien mira es admin de la beta? (puede revisar solicitudes) */
function useAdmin() {
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    void supabaseNavegador().rpc("es_admin").then(({ data }) => setAdmin(data === true));
  }, []);
  return admin;
}

// Configuraciones: tu perfil, cómo trabajas, el tema, el plan y la cuenta.
// Cada tarjeta guarda lo suyo; el tema cambia al instante.

function Tarjeta({ titulo, nota, extra, children }: { titulo: string; nota: string; extra?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="anim-linea rounded-3xl bg-white p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl">{titulo}</h2>
          <p className="mt-1 text-sm text-zinc-500">{nota}</p>
        </div>
        {extra}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Campo({ etiqueta, ...props }: { etiqueta: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-xs font-medium text-zinc-500">
      {etiqueta}
      <input {...props} className="mt-1.5 block w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition-colors duration-150 focus:border-black disabled:bg-zinc-50 disabled:text-zinc-500" />
    </label>
  );
}

function Chips({ valor, opciones, cambiar }: { valor: string; opciones: [string, string][]; cambiar: (v: string) => void }) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-2">
      {opciones.map(([id, texto]) => (
        <button key={id} type="button" onClick={() => cambiar(id)} className={`anim-toque rounded-full border px-4 py-2 text-sm transition-colors duration-150 ${valor === id ? "border-black bg-black text-white" : "border-zinc-300 hover:bg-zinc-50"}`}>
          {texto}
        </button>
      ))}
    </div>
  );
}

export default function Configuracion({ perfil, correo }: { perfil: Perfil; correo: string }) {
  const admin = useAdmin();
  const [guardado, setGuardado] = useState(perfil);
  const [p, setP] = useState(perfil);
  const [estado, setEstado] = useState<"" | "guardando" | "guardado">("");
  const [falla, setFalla] = useState<string | null>(null);
  const cambio = (["nombre", "agencia", "zona"] as const).some((k) => p[k] !== guardado[k]);

  async function guardar(nuevo: Perfil) {
    setEstado("guardando");
    setFalla(null);
    try {
      const { nombre, agencia, zona, enfoque, estilo, listo } = nuevo;
      await guardarPerfil({ nombre: nombre.trim(), agencia: agencia.trim(), zona: zona.trim(), enfoque, estilo, listo });
      setGuardado(nuevo);
      setEstado("guardado");
      setTimeout(() => setEstado(""), 2000);
    } catch (e) {
      setFalla((e as Error).message);
      setEstado("");
    }
  }

  // Los chips se guardan al instante.
  function elegir(campo: "enfoque" | "estilo", v: string) {
    const nuevo = { ...p, [campo]: v };
    setP(nuevo);
    void guardar({ ...guardado, [campo]: v });
  }

  return (
    <main className="min-h-dvh bg-fondo p-3 text-zinc-900">
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="lg:sticky lg:top-3 lg:flex lg:h-[calc(100dvh-1.5rem)]">
          <BarraNavegacion activa="configuracion" />
        </div>
        <div className="mx-auto w-full max-w-2xl flex-1 space-y-3">
          <header className="flex items-end justify-between gap-3 rounded-3xl bg-black p-6 text-white">
            <div>
              <h1 className="font-serif text-4xl">Configuraciones</h1>
              <p className="mt-1 text-sm text-zinc-400">{correo}</p>
            </div>
            <span aria-live="polite" className="text-sm text-zinc-400">
              {estado === "guardando" ? "Guardando…" : estado === "guardado" ? "Guardado ✓" : ""}
            </span>
          </header>

          {falla && <p className="rounded-2xl bg-white p-3 text-xs text-zinc-700">⚠ {falla}</p>}

          <Tarjeta
            titulo="Tu perfil"
            nota="Así te presenta CC cuando saludas a un cliente."
            extra={
              <button disabled={!cambio || !p.nombre.trim() || estado === "guardando"} onClick={() => void guardar(p)} className="anim-toque rounded-full bg-black px-5 py-2 text-sm font-medium text-white disabled:opacity-30">
                Guardar
              </button>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Nombre" value={p.nombre} onChange={(e) => setP({ ...p, nombre: e.target.value })} />
              <Campo etiqueta="Agencia" value={p.agencia} onChange={(e) => setP({ ...p, agencia: e.target.value })} />
              <Campo etiqueta="Zona donde más vendes" value={p.zona} onChange={(e) => setP({ ...p, zona: e.target.value })} />
              <Campo etiqueta="Correo" value={correo} disabled readOnly />
            </div>
          </Tarjeta>

          <Tarjeta titulo="Cómo trabajas" nota="CC adapta el tono de sus sugerencias. Se guarda al tocar.">
            <div className="space-y-4 text-xs font-medium text-zinc-500">
              <div>
                Qué haces más
                <Chips valor={p.enfoque} cambiar={(v) => elegir("enfoque", v)} opciones={[["venta", "Venta"], ["alquiler", "Alquiler"], ["ambos", "Ambos"], ["proyectos", "Proyectos nuevos"]]} />
              </div>
              <div>
                Tu estilo con el cliente
                <Chips valor={p.estilo} cambiar={(v) => elegir("estilo", v)} opciones={[["cercano", "Cercano y cálido"], ["formal", "Formal y directo"]]} />
              </div>
            </div>
          </Tarjeta>

          <Tarjeta titulo="Tema" nota="Claro, oscuro o el mismo de tu dispositivo.">
            <Tema />
          </Tarjeta>

          <Tarjeta titulo="Plan" nota="Beta privada: gratis mientras dure la beta." extra={<span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-500">Beta</span>}>
            <p className="rounded-2xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-500">Gracias por probar CC. Cuéntanos qué funciona y qué no: con tu opinión lo mejoramos.</p>
            {admin && (
              <Link href="/solicitudes" className="anim-toque mt-3 inline-flex rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white">
                Ver solicitudes de la beta
              </Link>
            )}
          </Tarjeta>

          <Tarjeta titulo="Avisos" nota="Recordatorios de tus tareas en este dispositivo." extra={<span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-500">Pronto</span>}>
            <p className="rounded-2xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-500">Aquí vas a elegir qué avisos recibes y a qué hora.</p>
          </Tarjeta>

          <Tarjeta titulo="Cuenta" nota="Cerrar sesión no borra nada: tus clientes y llamadas siguen guardados.">
            <form action="/auth/salir" method="post">
              <button className="anim-toque rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-medium transition-colors duration-150 hover:bg-zinc-50">Cerrar sesión</button>
            </form>
          </Tarjeta>
        </div>
      </div>
    </main>
  );
}
