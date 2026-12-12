import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Movimiento } from "@/components/Movimiento";
import { DemoLlamada } from "@/components/landing/DemoLlamada";

export const metadata: Metadata = {
  title: "CC · Asistente de IA en vivo para llamadas de ventas y soporte",
  description:
    "CC es un asistente de IA en vivo para llamadas de ventas y soporte: escucha a la persona que llama, te da la respuesta, registra al cliente y deja el reporte de cada llamada mientras hablas.",
};

const VERBOS = [
  {
    titulo: "Escucha",
    texto: "Oye la llamada desde tu computadora y la escribe palabra por palabra, separada entre tú y la persona que llama.",
    img: "/dither-escucha.png",
  },
  {
    titulo: "Ayuda",
    texto: "Te muestra qué responder en el momento: la solución, las palabras exactas y el siguiente paso.",
    img: "/dither-guia.png",
  },
  {
    titulo: "Organiza",
    texto: "Registra al cliente, el problema y cómo se resolvió. Tú solo atiendes.",
    img: "/dither-resume.png",
  },
];

const PASOS = [
  ["01", "Importa tu información", "Sube los manuales, procesos y respuestas con las que ya trabajas."],
  ["02", "Atiende la llamada", "Contesta en tu computadora, con tus audífonos. CC escucha y te ayuda en vivo."],
  ["03", "Cierra el caso", "El cliente queda registrado, con la solución, las tareas y el reporte."],
];


const FUNCIONES: { titulo: string; texto: string; icono: React.ReactNode; puntos: string[]; pronto?: boolean }[] = [
  {
    titulo: "Respuestas en vivo",
    texto: "Cuando la persona pregunta o se queja, CC te muestra qué decir y en qué paso del caso vas.",
    icono: <path d="M4 5h16v10H9l-5 4zM8 9h8M8 12h5" />,
    puntos: ["Respuesta lista en segundos", "Palabras exactas y datos clave", "Tú decides qué decir"],
  },
  {
    titulo: "Registro del cliente",
    texto: "CC te recuerda qué datos pedir y los anota mientras te los dicen. No escribes nada.",
    icono: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    puntos: ["Te dice qué falta pedir", "Se llena solo en la llamada", "Reconoce si ya llamó antes"],
  },
  {
    titulo: "Reporte de cada llamada",
    texto: "Al colgar queda el resumen, cómo se resolvió, las tareas y la transcripción completa.",
    icono: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 9h10M7 13h10M7 17h6" /></>,
    puntos: ["Resumen y solución", "Transcripción palabra por palabra", "Descárgalo en Markdown (.md)"],
  },
  {
    titulo: "Tu información, importada",
    texto: "Manuales, procesos, preguntas frecuentes y guiones. CC los usa para responder en la llamada.",
    icono: <path d="M12 3v12M7 10l5 5 5-5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />,
    puntos: ["Sube tus documentos", "CC responde con ellos", "Siempre al día"],
    pronto: true,
  },
  {
    titulo: "Investiga en vivo",
    texto: "Si la respuesta no está en tu información, CC la busca en internet mientras hablas y te dice de dónde la sacó.",
    icono: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
    puntos: ["Busca mientras hablas", "Con la fuente a la vista", "Solo lo que sirve al caso"],
    pronto: true,
  },
  {
    titulo: "Aprende de cada caso",
    texto: "Cuando un problema ya se resolvió una vez, CC lo reconoce y te lleva directo a la solución.",
    icono: <path d="M12 3a6 6 0 0 0-4 10.5V17h8v-3.5A6 6 0 0 0 12 3zM9 21h6" />,
    puntos: ["Reconoce problemas comunes", "Te da la solución que funcionó", "Cada caso, más rápido"],
    pronto: true,
  },
];

const BENEFICIOS: [string, string][] = [
  ["Te dice qué pedir", "Nombre, número de cuenta, el problema: CC te recuerda lo que falta y lo anota cuando te lo dicen."],
  ["Te ayuda con la calma", "Si la persona llega molesta, CC te sugiere cómo responder con amabilidad y volver a la solución."],
  ["Responde en segundos", "Escucha el problema y te da la respuesta según lo que ya se sabe del cliente y del caso."],
  ["Te muestra que está funcionando", "Ves en vivo que escucha: el micrófono, la transcripción y cada respuesta."],
  ["Guarda la transcripción", "Toda la llamada por escrito, y la descargas en Markdown (.md)."],
  ["Deja las tareas listas", "Lo que prometiste queda anotado como tarea, con el cliente y la fecha."],
];

const CASO = [
  "Escucha el problema",
  "Lo reconoce",
  "Busca en tu información",
  "Investiga en internet",
  "Te da la solución",
  "Registra el caso",
  "Aprende para la próxima",
];

const CINTA = ["Escucha", "Ayuda", "Organiza", "En vivo", "Common + Compliment", "Closed Captions"];

function Flecha() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function Landing() {
  return (
    <div className="tema-claro min-h-screen bg-cream text-ocean">
      <Movimiento />

      {/* Barra flotante */}
      <header className="fixed inset-x-0 top-4 z-20 flex justify-center px-4">
        <nav className="lx-entra flex w-full max-w-3xl items-center justify-between rounded-full bg-white/85 py-2 pl-4 pr-2 shadow-sm backdrop-blur">
          <Link href="/" aria-label="CC, inicio">
            <Logo tamano={30} conTexto />
          </Link>
          <div className="hidden items-center gap-6 text-sm text-zinc-600 sm:flex">
            <a href="#que-hace" className="transition-colors duration-150 hover:text-ocean">Qué hace</a>
            <a href="#demo" className="transition-colors duration-150 hover:text-ocean">Demo</a>
            <a href="#funciones" className="transition-colors duration-150 hover:text-ocean">Funciones</a>
            <a href="#beta" className="transition-colors duration-150 hover:text-ocean">Beta</a>
          </div>
          <div className="flex items-center gap-1">
            <Link href="/inicio" className="rounded-full px-4 py-2 text-sm font-medium transition-colors duration-150 hover:bg-zinc-100">
              Entrar
            </Link>
            <Link href="/beta" className="anim-toque rounded-full bg-ocean px-4 py-2 text-sm font-medium text-cream">
              Solicitar acceso
            </Link>
          </div>
        </nav>
      </header>

      <main className="p-3">
        {/* Portada */}
        <section className="relative overflow-hidden rounded-[2rem] bg-ocean text-cream">
          <div className="trama pointer-events-none absolute inset-0 text-cream opacity-[0.06]" />
          <div className="relative grid min-h-[92dvh] items-center gap-12 px-6 pb-14 pt-32 sm:px-12 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <p className="lx-entra flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-beige">
                <span className="lx-late inline-block h-2 w-2 rounded-full bg-beige text-beige" />
                Asistente de IA en vivo · Ventas y soporte
                <span className="rounded-full border border-beige/40 px-2 py-0.5 text-[10px] tracking-[0.15em]">Beta</span>
              </p>
              <h1 className="mt-5 font-serif text-6xl leading-[0.98] sm:text-7xl lg:text-8xl">
                <span className="lx-linea"><span>Resuelve mejor</span></span>
                <span className="lx-linea"><span>cada <span className="italic text-beige">llamada.</span></span></span>
              </h1>
              <p className="lx-entra mt-6 max-w-lg text-lg text-cream/75" style={{ "--i": 1 } as React.CSSProperties}>
                CC escucha a la persona que llama, te da la respuesta y registra todo el caso. Tú solo atiendes.
              </p>
              <div className="lx-entra mt-8 flex flex-wrap gap-3" style={{ "--i": 2 } as React.CSSProperties}>
                <Link href="/beta" className="lx-boton anim-toque flex items-center gap-2 rounded-full bg-cream px-6 py-3.5 text-sm font-semibold text-ocean">
                  Solicitar acceso a la beta <Flecha />
                </Link>
                <a href="#como-funciona" className="anim-toque rounded-full border border-cream/30 px-6 py-3.5 text-sm font-semibold text-cream transition-colors duration-150 hover:bg-cream/10">
                  Ver cómo funciona
                </a>
              </div>
              <p className="lx-entra mt-10 font-serif text-2xl text-cream/60" style={{ "--i": 3 } as React.CSSProperties}>
                CC{" "}
                <span className="lx-palabras text-cream">
                  <span>
                    <span>escucha.</span>
                    <span>ayuda.</span>
                    <span>organiza.</span>
                  </span>
                </span>
              </p>
            </div>

            {/* Audífono y película del producto, uno debajo del otro */}
            <div className="lx-entra mx-auto w-full max-w-sm" style={{ "--i": 3 } as React.CSSProperties}>
              <div className="relative mx-auto aspect-square w-3/4">
                <span className="lx-brillo" aria-hidden />
                <Image src="/logo-cream.png" alt="" width={826} height={826} priority className="lx-flota pixelado relative w-full" />
              </div>

              <div className="mt-4 rounded-3xl bg-cream p-4 text-ocean shadow-2xl">
                <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500">
                  <span className="lx-late inline-block h-2 w-2 rounded-full bg-ocean text-ocean" />
                  En vivo
                  <span className="lx-onda ml-auto flex items-center gap-[3px] text-ocean">
                    {[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}
                  </span>
                </div>
                <div className="mt-3 space-y-2 text-sm">
                  <div className="lx-esc1 rounded-2xl bg-zinc-200/60 p-3">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Escucha · el cliente</p>
                    <p className="mt-1">«Llevo dos días sin internet y ya reinicié el módem.»</p>
                  </div>
                  <div className="lx-esc2 rounded-2xl bg-ocean p-3 text-cream">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-beige">Ayuda · la respuesta</p>
                    <p className="mt-1 font-serif text-lg leading-snug">Revisar la línea desde aquí</p>
                    <p className="mt-1 text-[13px] text-cream/85">«Entiendo, y gracias por intentarlo. Voy a revisar su línea desde aquí. ¿Me confirma si la luz de internet del módem está en rojo?»</p>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                      {["Revisión remota", "Luz roja: cambiar equipo", "Pedir número de cuenta"].map((p) => <span key={p} className="rounded-full bg-cream/15 px-2 py-0.5">{p}</span>)}
                    </div>
                  </div>
                  <div className="lx-esc3 flex items-center gap-2 rounded-2xl border border-zinc-300 p-3">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ocean text-[10px] text-cream">✓</span>
                    <p><span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Organiza · caso </span>Cliente registrado</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Cinta */}
        <div className="overflow-hidden py-6" aria-hidden>
          <div className="lx-cinta font-serif text-3xl text-ocean/30">
            {[...CINTA, ...CINTA].map((t, i) => (
              <span key={i} className="flex items-center gap-8 pr-8">
                {t}
                <Image src="/logo-ocean.png" alt="" width={826} height={826} className="pixelado h-7 w-7 opacity-40" />
              </span>
            ))}
          </div>
        </div>

        {/* Tres verbos */}
        <section id="que-hace" className="mx-auto max-w-6xl scroll-mt-24 px-3 pb-24 pt-14">
          <p data-lx className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Qué hace</p>
          <h2 data-lx className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-6xl">
            Tú conversas. CC hace <span className="italic">lo demás.</span>
          </h2>
          <div className="mt-12 grid gap-3 md:grid-cols-3">
            {VERBOS.map((m, i) => (
              <article key={m.titulo} data-lx style={{ "--i": i } as React.CSSProperties} className="lx-tarjeta rounded-3xl bg-white p-6">
                <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-cream">
                  <Image src={m.img} alt="" width={480} height={480} className="pixelado w-1/2" />
                </div>
                <h3 className="mt-6 font-serif text-3xl">{m.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{m.texto}</p>
              </article>
            ))}
          </div>
        </section>


        {/* Demo de una llamada */}
        <section id="demo" className="mx-auto max-w-6xl scroll-mt-24 px-3 pb-24">
          <p data-lx className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Demo</p>
          <h2 data-lx className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-6xl">
            Así se ve una llamada <span className="italic">con CC.</span>
          </h2>
          <div data-lx className="mt-12">
            <DemoLlamada />
          </div>
        </section>


        {/* Sin memorizar nada */}
        <section id="beneficios" className="mx-auto max-w-6xl scroll-mt-24 px-3 pb-24">
          <p data-lx className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">En cada llamada</p>
          <h2 data-lx className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-6xl">
            No tienes que saberte <span className="italic">todo de memoria.</span>
          </h2>
          <p data-lx className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-600">
            Ni cada manual, ni cada solución, ni lo que dijo el cliente. CC lo trae, lo escucha y lo guarda por ti.
          </p>
          <div className="mt-12 grid gap-px overflow-hidden rounded-3xl bg-zinc-200 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFICIOS.map(([t, d], i) => (
              <div key={t} data-lx style={{ "--i": i % 3 } as React.CSSProperties} className="group bg-white p-6 transition-colors duration-300 hover:bg-cream/60">
                <span className="font-mono text-xs text-zinc-400">0{i + 1}</span>
                <p className="mt-6 text-xl font-medium transition-transform duration-300 group-hover:translate-x-1">{t}</p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Aprende de cada caso */}
        <section id="aprende" className="mx-3 mb-24 scroll-mt-24 overflow-hidden rounded-[2rem] bg-ocean px-6 py-20 text-cream sm:px-12">
          <div className="mx-auto max-w-6xl">
            <p data-lx className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-beige">
              Cómo resuelve un caso
              <span className="rounded-full border border-beige/40 px-2 py-0.5 text-[10px] tracking-[0.15em]">Pronto</span>
            </p>
            <h2 data-lx className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-6xl">
              Cada caso resuelto hace el siguiente <span className="italic text-beige">más rápido.</span>
            </h2>
            <div className="mt-8 grid gap-6 text-cream/75 md:grid-cols-2">
              <p data-lx className="leading-relaxed">
                CC reconoce el problema mientras la persona lo explica. Busca la respuesta en la información de tu empresa y,
                si no está ahí, la investiga en internet en vivo.
              </p>
              <p data-lx className="leading-relaxed">
                Cuando el caso se resuelve, CC guarda cómo se resolvió. La próxima vez que llegue el mismo problema, te lleva
                directo a la solución que ya funcionó.
              </p>
            </div>

            {/* El recorrido de un caso, paso a paso */}
            <div data-lx className="mt-14">
              <ol className="em-embudo grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                {CASO.map((e, i) => (
                  <li key={e} style={{ "--i": i } as React.CSSProperties} className="em-etapa relative rounded-2xl border border-cream/15 px-4 py-4">
                    <span className="font-mono text-[11px] text-beige">0{i + 1}</span>
                    <p className="mt-3 font-medium">{e}</p>
                    <span className="em-meta mt-2 inline-block rounded-full bg-cream px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ocean">Ahora</span>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-sm text-cream/50">Ejemplo: «Mi internet no funciona». CC ya vio ese caso y te da los pasos que lo resolvieron.</p>
            </div>
          </div>
        </section>

        {/* Funciones */}
        <section id="funciones" className="mx-auto max-w-6xl scroll-mt-24 px-3 pb-24">
          <p data-lx className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Funciones</p>
          <h2 data-lx className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-6xl">
            Todo lo que necesitas <span className="italic">en una llamada.</span>
          </h2>
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FUNCIONES.map((f, i) => (
              <article key={f.titulo} data-lx style={{ "--i": i % 3 } as React.CSSProperties} className="lx-tarjeta group flex flex-col rounded-3xl bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-ocean transition-transform duration-500 ease-[var(--ease-enter)] group-hover:-rotate-6 group-hover:scale-110">
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{f.icono}</svg>
                  </span>
                  {f.pronto && <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-500">Pronto</span>}
                </div>
                <h3 className="mt-6 font-serif text-3xl">{f.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{f.texto}</p>
                <ul className="mt-5 space-y-2 border-t border-zinc-200 pt-4 text-sm">
                  {f.puntos.map((p) => (
                    <li key={p} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-ocean" />
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Cómo funciona */}
        <section id="como-funciona" className="scroll-mt-24 rounded-[2rem] bg-zinc-950 px-6 py-20 text-cream sm:px-12">
          <div className="mx-auto max-w-6xl">
            <p data-lx className="font-mono text-xs uppercase tracking-[0.2em] text-beige">Cómo funciona</p>
            <h2 data-lx className="mt-4 font-serif text-5xl leading-tight sm:text-6xl">
              Tu computadora escucha.
              <br />
              <span className="italic text-beige">Tú resuelves.</span>
            </h2>
            <ol className="mt-14 grid gap-3 md:grid-cols-3">
              {PASOS.map(([n, t, d], i) => (
                <li key={n} data-lx style={{ "--i": i } as React.CSSProperties} className="rounded-3xl border border-cream/10 bg-cream/5 p-6 transition-colors duration-300 hover:bg-cream/10">
                  <span className="font-mono text-sm text-beige">{n}</span>
                  <p className="mt-8 text-xl font-medium">{t}</p>
                  <p className="mt-2 text-sm text-cream/60">{d}</p>
                </li>
              ))}
            </ol>
            <p data-lx className="mt-10 max-w-2xl text-sm text-cream/50">
              CC no guarda el audio: solo el texto de la llamada, en tu cuenta. Sigue las reglas de tu empresa para avisar
              que la llamada se registra.
            </p>
          </div>
        </section>

        {/* Por qué CC */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-3 py-24 md:grid-cols-2">
          <div>
            <p data-lx className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Por qué se llama CC</p>
            <h2 data-lx className="mt-4 font-serif text-5xl leading-tight sm:text-6xl">
              Common <span className="italic text-zinc-400">+</span> Compliment
            </h2>
            <p data-lx className="mt-3 font-serif text-3xl italic text-zinc-400">y Closed Captions</p>
          </div>
          <div className="space-y-4 text-lg leading-relaxed text-zinc-600">
            <p data-lx>
              Las mejores llamadas empiezan igual: encuentras algo en común con la persona y le haces un cumplido sincero.
              Hasta una llamada difícil cambia cuando la persona se siente escuchada.
            </p>
            <p data-lx>
              Y CC también son los subtítulos: CC escribe en vivo todo lo que se dice, para que nada se pierda.
            </p>
          </div>
        </section>

        {/* Beta */}
        <section id="beta" className="mx-auto max-w-6xl scroll-mt-24 px-3 pb-10">
          <div data-lx className="grid gap-10 rounded-[2rem] bg-white p-8 sm:p-12 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Beta privada</p>
              <p className="mt-4 font-serif text-6xl leading-none sm:text-7xl">
                Gratis <span className="text-3xl italic text-zinc-500">durante la beta</span>
              </p>
              <p className="mt-5 max-w-md text-zinc-600">
                CC está en beta. Estamos abriendo el acceso a pocos equipos de ventas y soporte para que lo usen en llamadas
                reales y nos digan qué funciona y qué mejorar. Pides tu acceso, lo revisamos y te avisamos.
              </p>
              <Link href="/beta" className="lx-boton anim-toque mt-8 inline-flex items-center gap-2 rounded-full bg-ocean px-8 py-4 text-sm font-semibold text-cream">
                Solicitar acceso <Flecha />
              </Link>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Lo que viene</p>
              <ul className="mt-4 space-y-2">
                {[
                  ["Conecta tu CRM", "Tus clientes y su historial, dentro de CC."],
                  ["Conecta tu sistema de llamadas", "CC escucha directo, sin compartir nada a mano."],
                  ["Panel del equipo", "Los casos de todo el equipo y lo que más se repite."],
                ].map(([t, d]) => (
                  <li key={t} className="flex items-start gap-3 rounded-2xl border border-zinc-200 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{t}</p>
                      <p className="mt-0.5 text-sm text-zinc-500">{d}</p>
                    </div>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-500">Pronto</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Cierre */}
        <section className="mx-auto flex max-w-6xl flex-col items-center px-3 py-28 text-center">
          <Image data-lx src="/logo-ocean.png" alt="" width={826} height={826} className="lx-flota pixelado w-28" />
          <h2 data-lx className="mt-8 font-serif text-5xl sm:text-6xl">
            Tu próxima llamada, <span className="italic">con CC.</span>
          </h2>
          <Link data-lx href="/beta" className="lx-boton anim-toque mt-8 flex items-center gap-2 rounded-full bg-ocean px-8 py-4 text-sm font-semibold text-cream">
            Solicitar acceso a la beta <Flecha />
          </Link>
        </section>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-4 px-8 pb-10 text-xs text-zinc-500">
        <Logo tamano={24} conTexto />
        <span>Hecho en Panamá para equipos de ventas y soporte.</span>
      </footer>
    </div>
  );
}
