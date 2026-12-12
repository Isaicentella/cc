"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const LLAMADAS = ["Menos de 10", "10 a 30", "30 a 60", "Más de 60"];

const campo =
  "mt-1.5 block w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition-colors duration-150 focus:border-ocean";

export function FormularioBeta() {
  const [estado, setEstado] = useState<"listo" | "enviando" | "ok" | "ya">("listo");
  const [falla, setFalla] = useState<string | null>(null);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEstado("enviando");
    setFalla(null);
    const datos = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch("/api/solicitud", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(datos) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok && (j.estado === "ok" || j.estado === "ya")) setEstado(j.estado);
    else {
      setFalla(j.error ?? "No se pudo enviar. Revisa tu conexión.");
      setEstado("listo");
    }
  }

  if (estado === "ok" || estado === "ya") {
    return (
      <div className="anim-linea">
        <Image src="/dither-guia.png" alt="" width={480} height={480} className="pixelado w-16" />
        <h2 className="mt-6 font-serif text-4xl">{estado === "ok" ? "¡Recibimos tu solicitud!" : "Ya tenemos tu solicitud"}</h2>
        <p className="mt-2 text-sm text-zinc-500">
          Revisamos cada solicitud a mano. Cuando te demos acceso, te avisamos y entras con el mismo correo.
        </p>
        <Link href="/" className="mt-6 inline-block text-sm text-zinc-500 underline">
          Volver al inicio
        </Link>
      </div>
    );
  }

  return (
    <div className="anim-linea">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">Beta privada · Gratis</p>
      <h2 className="mt-3 font-serif text-4xl">Solicita tu acceso</h2>
      <p className="mt-2 text-sm text-zinc-500">Cuéntanos de ti. Te avisamos cuando tu acceso esté listo.</p>

      <form onSubmit={enviar} className="mt-6 space-y-4">
        <label className="block text-xs font-medium text-zinc-500">
          Nombre
          <input name="nombre" required maxLength={120} placeholder="Nombre" className={campo} />
        </label>
        <label className="block text-xs font-medium text-zinc-500">
          Correo
          <input name="correo" type="email" required maxLength={200} placeholder="tu@correo.com" className={campo} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-medium text-zinc-500">
            WhatsApp <span className="text-zinc-400">(opcional)</span>
            <input name="telefono" type="tel" maxLength={40} placeholder="Número" className={campo} />
          </label>
          <label className="block text-xs font-medium text-zinc-500">
            Agencia <span className="text-zinc-400">(opcional)</span>
            <input name="agencia" maxLength={120} placeholder="Agencia o empresa" className={campo} />
          </label>
        </div>
        <label className="block text-xs font-medium text-zinc-500">
          Llamadas con clientes por semana
          <select name="llamadas" defaultValue="" className={campo}>
            <option value="" disabled>
              Elige una opción
            </option>
            {LLAMADAS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-medium text-zinc-500">
          ¿Qué te gustaría que CC hiciera por ti? <span className="text-zinc-400">(opcional)</span>
          <textarea name="mensaje" rows={3} maxLength={1000} placeholder="Escríbelo con tus palabras" className={`${campo} resize-none`} />
        </label>
        {/* Campo trampa para robots: no se ve. */}
        <input name="web" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <button disabled={estado === "enviando"} className="anim-toque w-full rounded-2xl bg-ocean py-3 text-sm font-semibold text-cream disabled:opacity-40">
          {estado === "enviando" ? "Enviando…" : "Solicitar acceso"}
        </button>
      </form>
      {falla && <p className="mt-4 rounded-2xl bg-zinc-100 p-3 text-xs text-zinc-700">⚠ {falla}</p>}
      <p className="mt-6 text-xs text-zinc-400">
        ¿Ya te dimos acceso?{" "}
        <Link href="/entrar" className="underline">
          Entra aquí
        </Link>
      </p>
    </div>
  );
}
