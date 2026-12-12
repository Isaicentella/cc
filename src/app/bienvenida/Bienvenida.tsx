"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { crearContacto, guardarPerfil } from "@/lib/datos";

// Bienvenida en 3 pasos: quién eres, cómo trabajas y tu primer contacto.
// Con esto CC te presenta bien en el saludo y adapta el tono del guion.

const PASOS = ["Tú", "Cómo trabajas", "Primer contacto"];

function Campo({ etiqueta, ...props }: { etiqueta: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-xs font-medium text-zinc-500">
      {etiqueta}
      <input
        {...props}
        className="mt-1.5 block w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 outline-none transition-colors duration-150 focus:border-black"
      />
    </label>
  );
}

function Opciones({ valor, opciones, cambiar }: { valor: string; opciones: [string, string][]; cambiar: (v: string) => void }) {
  return (
    <div className="mt-1.5 grid grid-cols-2 gap-2">
      {opciones.map(([id, texto]) => (
        <button
          key={id}
          type="button"
          onClick={() => cambiar(id)}
          className={`anim-toque rounded-2xl border px-4 py-3 text-left text-sm transition-colors duration-150 ${
            valor === id ? "border-black bg-black text-white" : "border-zinc-200 hover:bg-zinc-50"
          }`}
        >
          {texto}
        </button>
      ))}
    </div>
  );
}

export default function Bienvenida({ correo }: { correo: string }) {
  const router = useRouter();
  const [paso, setPaso] = useState(0);
  const [perfil, setPerfil] = useState({ nombre: "", agencia: "", zona: "", enfoque: "venta", estilo: "cercano" });
  const [contacto, setContacto] = useState({ nombre: "", telefono: "", origen: "" });
  const [guardando, setGuardando] = useState(false);
  const [falla, setFalla] = useState<string | null>(null);

  const puedeSeguir = paso === 0 ? perfil.nombre.trim().length > 1 : true;

  async function terminar(conContacto: boolean) {
    setGuardando(true);
    setFalla(null);
    try {
      await guardarPerfil({ ...perfil, listo: true });
      if (conContacto && contacto.nombre.trim()) await crearContacto({ ...contacto, nombre: contacto.nombre.trim() });
      router.replace("/inicio");
    } catch (e) {
      setFalla((e as Error).message);
      setGuardando(false);
    }
  }

  function seguir(e: React.FormEvent) {
    e.preventDefault();
    if (!puedeSeguir) return;
    if (paso < 2) setPaso(paso + 1);
    else void terminar(true);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-200/70 p-4 text-zinc-900">
      <form onSubmit={seguir} className="w-full max-w-lg rounded-3xl bg-white p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-sm font-bold text-white">CC</div>
          <div className="ml-auto flex gap-1.5">
            {PASOS.map((p, i) => (
              <span key={p} title={p} className={`h-1.5 w-8 rounded-full transition-colors duration-200 ${i <= paso ? "bg-black" : "bg-zinc-200"}`} />
            ))}
          </div>
        </div>

        <div key={paso} className="anim-linea mt-8 min-h-[300px]">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
            Paso {paso + 1} de 3 · {PASOS[paso]}
          </p>

          {paso === 0 && (
            <>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">Bienvenido a CC</h1>
              <p className="mt-2 text-sm text-zinc-500">Así te presenta el coach cuando saludas. Entraste como {correo}.</p>
              <div className="mt-6 space-y-4">
                <Campo etiqueta="Tu nombre" autoFocus required placeholder="Isai Centella" value={perfil.nombre} onChange={(e) => setPerfil({ ...perfil, nombre: e.target.value })} />
                <Campo etiqueta="Tu agencia (opcional)" placeholder="IV Real Estate" value={perfil.agencia} onChange={(e) => setPerfil({ ...perfil, agencia: e.target.value })} />
              </div>
            </>
          )}

          {paso === 1 && (
            <>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">¿Cómo trabajas?</h1>
              <p className="mt-2 text-sm text-zinc-500">CC adapta el tono de los guiones a tu forma de vender.</p>
              <div className="mt-6 space-y-5">
                <Campo etiqueta="Zona donde más vendes" placeholder="San Francisco, Costa del Este…" value={perfil.zona} onChange={(e) => setPerfil({ ...perfil, zona: e.target.value })} />
                <div className="text-xs font-medium text-zinc-500">
                  Qué haces más
                  <Opciones valor={perfil.enfoque} cambiar={(v) => setPerfil({ ...perfil, enfoque: v })} opciones={[["venta", "Venta"], ["alquiler", "Alquiler"], ["ambos", "Ambos"], ["proyectos", "Proyectos nuevos"]]} />
                </div>
                <div className="text-xs font-medium text-zinc-500">
                  Tu estilo con el cliente
                  <Opciones valor={perfil.estilo} cambiar={(v) => setPerfil({ ...perfil, estilo: v })} opciones={[["cercano", "Cercano y cálido"], ["formal", "Formal y directo"]]} />
                </div>
              </div>
            </>
          )}

          {paso === 2 && (
            <>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">Tu primer contacto</h1>
              <p className="mt-2 text-sm text-zinc-500">A quién vas a llamar. Lo puedes dejar para después.</p>
              <div className="mt-6 space-y-4">
                <Campo etiqueta="Nombre del cliente" autoFocus placeholder="Lucas" value={contacto.nombre} onChange={(e) => setContacto({ ...contacto, nombre: e.target.value })} />
                <Campo etiqueta="Teléfono" type="tel" placeholder="+507 …" value={contacto.telefono} onChange={(e) => setContacto({ ...contacto, telefono: e.target.value })} />
                <Campo etiqueta="¿De dónde viene?" placeholder="Anuncio, referido, Instagram…" value={contacto.origen} onChange={(e) => setContacto({ ...contacto, origen: e.target.value })} />
              </div>
            </>
          )}
        </div>

        {falla && <p className="mt-4 rounded-2xl bg-zinc-50 p-3 text-xs text-zinc-700">⚠ {falla}</p>}

        <div className="mt-6 flex items-center gap-3">
          {paso > 0 && (
            <button type="button" onClick={() => setPaso(paso - 1)} className="anim-toque rounded-2xl px-4 py-3 text-sm text-zinc-500 hover:bg-zinc-50">
              Atrás
            </button>
          )}
          {paso === 2 && (
            <button type="button" disabled={guardando} onClick={() => void terminar(false)} className="anim-toque ml-auto rounded-2xl px-4 py-3 text-sm text-zinc-500 hover:bg-zinc-50">
              Saltar
            </button>
          )}
          <button
            disabled={!puedeSeguir || guardando}
            className={`anim-toque rounded-2xl bg-black px-6 py-3 text-sm font-semibold text-white disabled:opacity-40 ${paso === 2 ? "" : "ml-auto"}`}
          >
            {guardando ? "Guardando…" : paso < 2 ? "Seguir" : "Empezar"}
          </button>
        </div>
      </form>
    </main>
  );
}
