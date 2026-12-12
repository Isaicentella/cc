"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { supabaseNavegador } from "@/lib/supabase/navegador";

const ERRORES: Record<string, string> = {
  enlace: "El enlace ya no sirve. Pide otro.",
  permiso: "Este correo no tiene acceso a la app.",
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

  return (
    <div className="anim-linea w-full max-w-sm rounded-3xl bg-white p-8">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-sm font-bold text-white">CC</div>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">CC</h1>
      <p className="mt-1 text-sm text-zinc-500">Tu coach en vivo para llamadas de venta.</p>
      {estado === "enviado" ? (
        <p className="mt-3 text-sm text-zinc-600">
          Te mandamos un enlace a <b className="text-zinc-900">{correo}</b>. Ábrelo en este mismo navegador para entrar.
        </p>
      ) : (
        <form onSubmit={enviar} className="mt-6 space-y-3">
          <label className="block text-xs text-zinc-500">
            Tu correo
            <input
              type="email"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className="mt-1 block w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-black"
            />
          </label>
          <button
            disabled={estado === "enviando"}
            className="anim-toque w-full rounded-2xl bg-black py-3 text-sm font-semibold text-white disabled:opacity-40"
          >
            {estado === "enviando" ? "Enviando…" : "Enviarme el enlace"}
          </button>
          <p className="text-xs text-zinc-400">Sin contraseña: te llega un enlace para entrar.</p>
        </form>
      )}
      {falla && <p className="mt-4 rounded-2xl bg-zinc-50 p-3 text-xs text-zinc-700">⚠ {falla}</p>}
    </div>
  );
}

export default function Entrar() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-200/70 p-4 text-zinc-900">
      <Suspense>
        <Formulario />
      </Suspense>
    </main>
  );
}
