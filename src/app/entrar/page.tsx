"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabaseNavegador } from "@/lib/supabase/navegador";

const ERRORES: Record<string, string> = {
  enlace: "El enlace ya no sirve. Pide otro.",
  permiso: "Este correo todavía no tiene acceso a CC.",
};

function Formulario() {
  const error = useSearchParams().get("error");
  const [correo, setCorreo] = useState("");
  const [estado, setEstado] = useState<"listo" | "enviando" | "enviado">("listo");
  const [falla, setFalla] = useState<string | null>(error ? ERRORES[error] ?? null : null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    setFalla(null);
    const { error } = await supabaseNavegador().auth.signInWithOtp({
      email: correo.trim(),
      options: { emailRedirectTo: `${location.origin}/auth/confirm` },
    });
    if (error) {
      setFalla(error.message);
      setEstado("listo");
    } else setEstado("enviado");
  }

  if (estado === "enviado") {
    return (
      <div className="anim-linea">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
        </div>
        <h2 className="mt-6 text-2xl font-semibold tracking-tight">Revisa tu correo</h2>
        <p className="mt-2 text-sm text-zinc-500">
          Te mandamos un enlace a <b className="text-zinc-900">{correo}</b>. Ábrelo en este mismo navegador para entrar.
        </p>
        <button onClick={() => setEstado("listo")} className="mt-6 text-sm text-zinc-500 underline">
          Usar otro correo
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="anim-linea">
      <h2 className="text-2xl font-semibold tracking-tight">Entrar a CC</h2>
      <p className="mt-2 text-sm text-zinc-500">Sin contraseña: te llega un enlace al correo.</p>
      <label className="mt-8 block text-xs font-medium text-zinc-500">
        Correo
        <input
          type="email"
          required
          autoFocus
          placeholder="tu@correo.com"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          className="mt-1.5 block w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 outline-none transition-colors duration-150 focus:border-black"
        />
      </label>
      <button
        disabled={estado === "enviando"}
        className="anim-toque mt-4 w-full rounded-2xl bg-black py-3 text-sm font-semibold text-white disabled:opacity-40"
      >
        {estado === "enviando" ? "Enviando…" : "Enviarme el enlace"}
      </button>
      {falla && <p className="mt-4 rounded-2xl bg-zinc-50 p-3 text-xs text-zinc-700">⚠ {falla}</p>}
    </form>
  );
}

export default function Entrar() {
  return (
    <main className="grid min-h-screen bg-zinc-200/70 p-3 text-zinc-900 lg:grid-cols-[1.1fr_1fr]">
      {/* Marca */}
      <section className="relative hidden flex-col justify-between overflow-hidden rounded-3xl bg-black p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-bold text-black">CC</div>
          <span className="text-sm text-zinc-400">Coach de llamadas</span>
        </div>
        <div>
          <p className="text-6xl font-semibold leading-none tracking-tight">
            Common
            <br />
            <span className="text-zinc-500">+</span> Compliment
          </p>
          <p className="mt-6 max-w-md text-lg text-zinc-400">
            Encuentra algo en común, haz un cumplido sincero y deja que CC te sople el resto de la llamada.
          </p>
        </div>
        <ul className="grid grid-cols-3 gap-3 text-sm">
          {[
            ["Escucha", "Transcribe la llamada en vivo"],
            ["Guía", "Te dice qué responder"],
            ["Resume", "Notas, tareas y coach al colgar"],
          ].map(([t, d]) => (
            <li key={t} className="rounded-2xl bg-zinc-900 p-4">
              <p className="font-medium">{t}</p>
              <p className="mt-1 text-xs text-zinc-500">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Formulario */}
      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm rounded-3xl bg-white p-8">
          <div className="mb-8 flex h-10 w-10 items-center justify-center rounded-full bg-black text-sm font-bold text-white lg:hidden">CC</div>
          <Suspense>
            <Formulario />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
