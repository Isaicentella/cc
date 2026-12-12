import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { FormularioBeta } from "./FormularioBeta";

export const metadata: Metadata = {
  title: "Solicitar acceso a la beta · CC",
  description: "CC está en beta privada y gratis. Pide tu acceso y te avisamos.",
};

export default function Beta() {
  return (
    <main className="tema-claro grid min-h-screen bg-cream p-3 text-ocean lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden rounded-[2rem] bg-ocean p-10 text-cream lg:flex">
        <div className="trama pointer-events-none absolute inset-0 text-cream opacity-[0.06]" />
        <Link href="/" className="relative">
          <Logo tamano={40} conTexto />
        </Link>
        <div className="relative">
          <Image src="/logo-cream.png" alt="" width={826} height={826} className="pixelado mb-8 w-36" />
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-beige">Beta privada · Gratis</p>
          <p className="mt-4 font-serif text-6xl leading-[0.95]">
            Ayúdanos a construir <span className="italic text-beige">CC.</span>
          </p>
          <p className="mt-6 max-w-md text-lg text-cream/70">
            Estamos abriendo CC a pocos equipos que atienden llamadas. Lo usas gratis en tus llamadas reales y nos cuentas qué funciona y qué no.
          </p>
        </div>
        <ul className="relative grid grid-cols-3 gap-3 text-sm">
          {[
            ["Gratis", "Mientras dure la beta"],
            ["Acceso por invitación", "Aprobamos cada solicitud"],
            ["Tu opinión cuenta", "Lo mejoramos contigo"],
          ].map(([t, d]) => (
            <li key={t} className="rounded-2xl bg-cream/5 p-4">
              <p className="font-medium">{t}</p>
              <p className="mt-1 text-xs text-cream/50">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl bg-white p-8">
          <Link href="/" className="mb-8 block lg:hidden">
            <Logo tamano={36} conTexto />
          </Link>
          <FormularioBeta />
        </div>
      </section>
    </main>
  );
}
