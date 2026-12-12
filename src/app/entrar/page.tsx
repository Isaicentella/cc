"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Logo } from "@/components/Logo";
import { supabaseNavegador } from "@/lib/supabase/navegador";

const ERRORES: Record<string, string> = {
  enlace: "El enlace ya no sirve. Pide otro.",
  permiso: "Tu cuenta ya está creada. El plan de US$10 al mes se activa pronto: por ahora CC está en acceso privado.",
  google: "No se pudo entrar con Google. Prueba otra vez o usa tu correo.",
};

function Formulario() {
  const params = useSearchParams();
  const error = params.get("error");
  const [registro, setRegistro] = useState(params.get("modo") === "registro");
  const [recordado, setRecordado] = useState<{ nombre: string; correo: string } | null>(() => {
    try {
      return typeof window === "undefined" ? null : JSON.parse(localStorage.getItem("cc-usuario") ?? "null");
    } catch {
      return null;
    }
  });
  const [correo, setCorreo] = useState(recordado?.correo ?? "");
  const [estado, setEstado] = useState<"listo" | "enviando" | "enviado">("listo");
  const [falla, setFalla] = useState<string | null>(error ? ERRORES[error] ?? null : null);

  async function conGoogle() {
    setFalla(null);
    const { error } = await supabaseNavegador().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/confirm`, queryParams: recordado ? { login_hint: recordado.correo } : undefined },
    });
    if (error) setFalla(ERRORES.google);
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    setFalla(null);
    const { error } = await supabaseNavegador().auth.signInWithOtp({
      email: correo.trim(),
      options: { emailRedirectTo: `${location.origin}/auth/confirm`, shouldCreateUser: true },
    });
    if (error) {
      setFalla(error.message);
      setEstado("listo");
    } else setEstado("enviado");
  }

  if (estado === "enviado") {
    return (
      <div className="anim-linea">
        <Image src="/dither-guia.png" alt="" width={480} height={480} className="pixelado w-16" />
        <h2 className="mt-6 font-serif text-4xl">Revisa tu correo</h2>
        <p className="mt-2 text-sm text-zinc-500">
          Te mandamos un enlace a <b className="text-zinc-900">{correo}</b>. Ábrelo en este mismo navegador para{" "}
          {registro ? "crear tu cuenta" : "entrar"}.
        </p>
        <button onClick={() => setEstado("listo")} className="mt-6 text-sm text-zinc-500 underline">
          Usar otro correo
        </button>
      </div>
    );
  }

  const pestañas: [boolean, string][] = [
    [false, "Entrar"],
    [true, "Crear cuenta"],
  ];

  return (
    <div className="anim-linea">
      <div className="mb-8 grid grid-cols-2 rounded-full bg-zinc-100 p-1 text-sm font-medium">
        {pestañas.map(([valor, texto]) => (
          <button
            key={texto}
            type="button"
            onClick={() => setRegistro(valor)}
            className={`rounded-full py-2 transition-colors duration-150 ${registro === valor ? "bg-white shadow-sm" : "text-zinc-500"}`}
          >
            {texto}
          </button>
        ))}
      </div>

      <h2 className="font-serif text-4xl">{recordado && !registro ? `Hola de nuevo, ${recordado.nombre}` : registro ? "Crea tu cuenta" : "Entra a CC"}</h2>
      <p className="mt-2 text-sm text-zinc-500">
        {recordado && !registro ? (
          <>
            {recordado.correo} ·{" "}
            <button
              type="button"
              className="underline"
              onClick={() => {
                localStorage.removeItem("cc-usuario");
                setRecordado(null);
                setCorreo("");
              }}
            >
              No soy yo
            </button>
          </>
        ) : registro ? "Sin contraseña: con Google o con tu correo." : "Sin contraseña: con Google o con un enlace al correo."}
      </p>

      <button
        type="button"
        onClick={conGoogle}
        className="anim-toque mt-8 flex w-full items-center justify-center gap-3 rounded-2xl border border-zinc-300 bg-white py-3 text-sm font-semibold"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
          <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z" />
          <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24z" />
          <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.9l4-3.1z" />
          <path fill="#EA4335" d="M12 4.8c1.7 0 3.3.6 4.5 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z" />
        </svg>
        {registro ? "Crear cuenta con Google" : "Entrar con Google"}
      </button>

      <div className="my-6 flex items-center gap-3 text-xs text-zinc-400">
        <span className="h-px flex-1 bg-zinc-200" /> o con tu correo <span className="h-px flex-1 bg-zinc-200" />
      </div>

      <form onSubmit={enviar}>
        <label className="block text-xs font-medium text-zinc-500">
          Correo
          <input
            type="email"
            required
            placeholder="tu@correo.com"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            className="mt-1.5 block w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition-colors duration-150 focus:border-ocean"
          />
        </label>
        <button
          disabled={estado === "enviando"}
          className="anim-toque mt-4 w-full rounded-2xl bg-ocean py-3 text-sm font-semibold text-cream disabled:opacity-40"
        >
          {estado === "enviando" ? "Enviando…" : registro ? "Crear cuenta con mi correo" : "Enviarme el enlace"}
        </button>
      </form>
      {falla && <p className="mt-4 rounded-2xl bg-zinc-100 p-3 text-xs text-zinc-700">⚠ {falla}</p>}
    </div>
  );
}

export default function Entrar() {
  return (
    <main className="tema-claro grid min-h-screen bg-cream p-3 text-ocean lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden rounded-[2rem] bg-ocean p-10 text-cream lg:flex">
        <div className="trama pointer-events-none absolute inset-0 text-cream opacity-[0.06]" />
        <Link href="/" className="relative">
          <Logo tamano={40} conTexto />
        </Link>
        <div className="relative">
          <Image src="/logo-cream.png" alt="" width={826} height={826} className="pixelado mb-8 w-40" />
          <p className="font-serif text-7xl leading-[0.95]">
            Vende mejor
            <br />
            en cada <span className="italic text-beige">llamada.</span>
          </p>
          <p className="mt-6 max-w-md text-lg text-cream/70">
            CC escucha tu llamada, te dice qué responder y organiza tus clientes y tareas. Todo mientras hablas.
          </p>
        </div>
        <ul className="relative grid grid-cols-3 gap-3 text-sm">
          {[
            ["Escucha", "Escribe la llamada en vivo"],
            ["Ayuda", "Te dice qué responder"],
            ["Organiza", "Clientes y tareas al día"],
          ].map(([t, d]) => (
            <li key={t} className="rounded-2xl bg-cream/5 p-4">
              <p className="font-medium">{t}</p>
              <p className="mt-1 text-xs text-cream/50">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm rounded-3xl bg-white p-8">
          <Link href="/" className="mb-8 block lg:hidden">
            <Logo tamano={36} conTexto />
          </Link>
          <Suspense>
            <Formulario />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
