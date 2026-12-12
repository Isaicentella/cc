import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = {
  title: "CC · Coach en vivo para tus llamadas de venta",
  description:
    "CC escucha tu llamada, te sugiere qué decir en el momento y al colgar te deja las notas, las tareas y tu nota de coach. Para brokers de bienes raíces.",
};

const MOMENTOS = [
  {
    titulo: "Escucha",
    texto: "Transcribe la llamada en vivo desde el micrófono de tu laptop, con tu celular en altavoz.",
    img: "/dither-escucha.png",
  },
  {
    titulo: "Guía",
    texto: "Te muestra qué responder en el momento: algo en común, un cumplido sincero, la siguiente pregunta.",
    img: "/dither-guia.png",
  },
  {
    titulo: "Resume",
    texto: "Al colgar, actualiza la ficha del cliente, crea las tareas y te da tu nota de coach.",
    img: "/dither-resume.png",
  },
];

const PASOS = [
  ["01", "Elige al cliente", "Abres CC en tu laptop y eliges a quién vas a llamar."],
  ["02", "Llama en altavoz", "Marcas desde tu celular. CC escucha y te va guiando."],
  ["03", "Cuelga y sigue", "Las notas y las tareas quedan listas en tu inicio."],
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-cream text-ocean">
      {/* Barra flotante */}
      <header className="fixed inset-x-0 top-4 z-20 flex justify-center px-4">
        <nav className="flex w-full max-w-3xl items-center justify-between rounded-full bg-white/85 py-2 pl-4 pr-2 shadow-sm backdrop-blur">
          <Link href="/" aria-label="CC">
            <Logo tamano={30} conTexto />
          </Link>
          <div className="hidden items-center gap-6 text-sm text-zinc-600 sm:flex">
            <a href="#momentos" className="hover:text-ocean">Qué hace</a>
            <a href="#como-funciona" className="hover:text-ocean">Cómo funciona</a>
          </div>
          <div className="flex items-center gap-1">
            <Link href="/inicio" className="rounded-full px-4 py-2 text-sm font-medium hover:bg-zinc-100">
              Entrar
            </Link>
            <Link href="/entrar?modo=registro" className="anim-toque rounded-full bg-ocean px-4 py-2 text-sm font-medium text-cream">
              Crear cuenta
            </Link>
          </div>
        </nav>
      </header>

      <main className="p-3">
        {/* Portada */}
        <section className="relative overflow-hidden rounded-[2rem] bg-ocean text-cream">
          <div className="trama pointer-events-none absolute inset-0 text-cream opacity-[0.06]" />
          <div className="relative grid min-h-[92vh] items-end gap-10 px-6 pb-12 pt-32 sm:px-12 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:pb-16">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-beige">Coach en vivo para brokers</p>
              <h1 className="mt-5 font-serif text-6xl leading-[0.95] sm:text-7xl lg:text-8xl">
                Common
                <br />
                <span className="italic text-beige">+</span> Compliment
              </h1>
              <p className="mt-6 max-w-lg text-lg text-cream/75">
                Encuentra algo en común, haz un cumplido sincero y deja que CC te sople el resto de la llamada.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/entrar?modo=registro" className="anim-toque rounded-full bg-cream px-6 py-3 text-sm font-semibold text-ocean">
                  Crear cuenta
                </Link>
                <a href="#como-funciona" className="anim-toque rounded-full border border-cream/30 px-6 py-3 text-sm font-semibold text-cream">
                  Ver cómo funciona
                </a>
              </div>
            </div>

            {/* Audífono + tarjeta en vivo */}
            <div className="relative mx-auto w-full max-w-md">
              <Image src="/logo-cream.png" alt="" width={826} height={826} priority className="pixelado w-full" />
              <div className="anim-tarjeta absolute -bottom-2 left-0 right-6 rounded-2xl bg-cream p-4 text-ocean shadow-xl sm:-left-10">
                <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-ocean" />
                  En vivo · 00:01:12
                </div>
                <p className="mt-2 text-sm text-zinc-600">Cliente: «Buscamos algo cerca del colegio de los niños.»</p>
                <p className="mt-2 border-t border-zinc-200 pt-2 text-sm font-semibold">
                  CC: Pregúntele en qué colegio están y comente que usted conoce la zona.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Tres momentos */}
        <section id="momentos" className="mx-auto max-w-6xl scroll-mt-24 px-3 py-24">
          <h2 className="max-w-2xl font-serif text-5xl leading-tight sm:text-6xl">
            Durante y <span className="italic">después</span> de cada llamada.
          </h2>
          <div className="mt-12 grid gap-3 md:grid-cols-3">
            {MOMENTOS.map((m) => (
              <article key={m.titulo} className="rounded-3xl bg-white p-6">
                <div className="flex aspect-square items-center justify-center rounded-2xl bg-cream">
                  <Image src={m.img} alt="" width={480} height={480} className="pixelado w-2/3" />
                </div>
                <h3 className="mt-6 font-serif text-3xl">{m.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{m.texto}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Cómo funciona */}
        <section id="como-funciona" className="scroll-mt-24 rounded-[2rem] bg-zinc-950 px-6 py-20 text-cream sm:px-12">
          <div className="mx-auto max-w-6xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-beige">Cómo funciona</p>
            <h2 className="mt-4 font-serif text-5xl leading-tight sm:text-6xl">
              Tu laptop escucha.
              <br />
              <span className="italic text-beige">Tú cierras.</span>
            </h2>
            <ol className="mt-14 grid gap-3 md:grid-cols-3">
              {PASOS.map(([n, t, d]) => (
                <li key={n} className="rounded-3xl border border-cream/10 bg-cream/5 p-6">
                  <span className="font-mono text-sm text-beige">{n}</span>
                  <p className="mt-8 text-xl font-medium">{t}</p>
                  <p className="mt-2 text-sm text-cream/60">{d}</p>
                </li>
              ))}
            </ol>
            <p className="mt-10 max-w-2xl text-sm text-cream/50">
              CC no guarda el audio: solo el texto de la llamada, en tu cuenta. Te recomendamos avisarle a tu cliente que
              tomas notas de la llamada.
            </p>
          </div>
        </section>

        {/* Cierre */}
        <section className="mx-auto flex max-w-6xl flex-col items-center px-3 py-28 text-center">
          <Image src="/logo-ocean.png" alt="" width={826} height={826} className="pixelado w-28" />
          <h2 className="mt-8 font-serif text-5xl sm:text-6xl">
            Tu próxima llamada, <span className="italic">con coach.</span>
          </h2>
          <Link href="/entrar?modo=registro" className="anim-toque mt-8 rounded-full bg-ocean px-8 py-3.5 text-sm font-semibold text-cream">
            Crear cuenta
          </Link>
        </section>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-4 px-8 pb-10 text-xs text-zinc-500">
        <Logo tamano={24} conTexto />
        <span>Hecho en Panamá para brokers de bienes raíces.</span>
      </footer>
    </div>
  );
}
