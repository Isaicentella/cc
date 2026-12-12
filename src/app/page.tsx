import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Movimiento } from "@/components/Movimiento";
import { DemoLlamada } from "@/components/landing/DemoLlamada";

export const metadata: Metadata = {
  title: "CC · Tu asistente de ventas en vivo",
  description:
    "CC es un asistente de ventas en vivo para brokers de bienes raíces: escucha tu llamada, te dice qué responder y organiza tus clientes y tareas mientras hablas.",
};

const VERBOS = [
  {
    titulo: "Escucha",
    texto: "Oye la llamada desde tu laptop y la escribe palabra por palabra mientras hablas.",
    img: "/dither-escucha.png",
  },
  {
    titulo: "Ayuda",
    texto: "Te muestra qué responder en el momento: la objeción, el dato de la propiedad, la siguiente pregunta.",
    img: "/dither-guia.png",
  },
  {
    titulo: "Organiza",
    texto: "Llena la ficha del cliente y anota tus tareas. Tú solo conversas.",
    img: "/dither-resume.png",
  },
];

const PASOS = [
  ["01", "Elige al cliente", "Abre CC en tu laptop y elige a quién vas a llamar."],
  ["02", "Llama en altavoz", "Marca desde tu celular. CC escucha y te ayuda en vivo."],
  ["03", "Cierra la llamada", "Tus clientes y tus tareas ya quedaron al día."],
];


const FUNCIONES: { titulo: string; texto: string; icono: React.ReactNode; puntos: string[]; pronto?: boolean }[] = [
  {
    titulo: "El flujo de la llamada",
    texto: "De principio a fin, CC te lleva paso a paso: antes, durante y al colgar.",
    icono: <path d="M4 6h10M4 12h16M4 18h7M17 4l3 2-3 2M14 16l3 2-3 2" />,
    puntos: ["Elige al cliente y marca", "Escucha y ayuda en vivo", "Todo queda guardado"],
  },
  {
    titulo: "Respuestas y guion",
    texto: "Cuando el cliente pregunta u objeta, CC te muestra qué decir y en qué paso del guion vas.",
    icono: <path d="M4 5h16v10H9l-5 4zM8 9h8M8 12h5" />,
    puntos: ["Respuesta lista en segundos", "Guion por etapa del embudo", "Tú decides qué decir"],
  },
  {
    titulo: "Clientes y sus fichas",
    texto: "Cada cliente tiene su ficha: qué busca, presupuesto, forma de pago y notas de cada llamada.",
    icono: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    puntos: ["Se llena sola en la llamada", "Etapa del embudo al día", "Notas con fecha"],
  },
  {
    titulo: "Propiedades y sus fichas",
    texto: "Los datos de cada propiedad a la mano mientras hablas: precio, metros, amenidades y condiciones.",
    icono: <path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
    puntos: ["Ficha de cada propiedad", "CC la usa para responder", "Lo que falta confirmar"],
    pronto: true,
  },
  {
    titulo: "Tareas",
    texto: "CC anota lo que prometiste en la llamada y te lo recuerda, por cliente.",
    icono: <path d="M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9" />,
    puntos: ["Se crean solas al colgar", "Con fecha y cliente", "Márcalas al terminar"],
  },
  {
    titulo: "Historial y transcripción",
    texto: "Cada llamada queda con su resumen, la transcripción completa y una nota para mejorar.",
    icono: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="m10 9 5 3-5 3z" /></>,
    puntos: ["Transcripción palabra por palabra", "Descárgala en Markdown (.md)", "Sin guardar el audio"],
  },
];

const BENEFICIOS: [string, string][] = [
  ["Te recuerda al cliente", "Su contexto y en qué está interesado, antes de que conteste."],
  ["Te trae la propiedad", "Los datos de la propiedad a la mano, sin buscar en otra pantalla."],
  ["Responde en medio segundo", "Escucha al cliente y te da la respuesta según su contexto, la propiedad y la meta de la llamada."],
  ["Te muestra que está funcionando", "Ves en vivo que escucha: el micrófono, la transcripción y cada respuesta."],
  ["Guarda la transcripción", "Toda la llamada por escrito, y la descargas en Markdown (.md) para llevarla a tu día."],
  ["Guarda tus tareas", "Lo que prometiste queda anotado como tarea y recordatorio para después."],
];

const ETAPAS = ["Onboarding", "Visita", "Post visita", "Oferta", "Contrato", "Firma", "Entrega"];

const CINTA = ["Escucha", "Ayuda", "Organiza", "En vivo", "Common + Compliment", "Hecho para brokers"];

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
                Asistente de ventas en vivo
                <span className="rounded-full border border-beige/40 px-2 py-0.5 text-[10px] tracking-[0.15em]">Beta</span>
              </p>
              <h1 className="mt-5 font-serif text-6xl leading-[0.98] sm:text-7xl lg:text-8xl">
                <span className="lx-linea"><span>Vende mejor</span></span>
                <span className="lx-linea"><span>en cada <span className="italic text-beige">llamada.</span></span></span>
              </h1>
              <p className="lx-entra mt-6 max-w-lg text-lg text-cream/75" style={{ "--i": 1 } as React.CSSProperties}>
                CC escucha tu llamada, te dice qué responder y organiza tus clientes y tareas. Todo mientras hablas.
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
                    <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Escucha · el cliente pregunta</p>
                    <p className="mt-1">«¿Y el mantenimiento qué incluye?»</p>
                  </div>
                  <div className="lx-esc2 rounded-2xl bg-ocean p-3 text-cream">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-beige">Ayuda · la respuesta</p>
                    <p className="mt-1 font-serif text-lg leading-snug">Qué incluye el mantenimiento</p>
                    <p className="mt-1 text-[13px] text-cream/85">«El mantenimiento es de US$180 al mes e incluye seguridad las 24 horas, piscina y gimnasio. ¿Qué es lo más importante para su familia?»</p>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                      {["US$180 al mes", "Seguridad 24/7", "Piscina y gimnasio"].map((p) => <span key={p} className="rounded-full bg-cream/15 px-2 py-0.5">{p}</span>)}
                    </div>
                  </div>
                  <div className="lx-esc3 flex items-center gap-2 rounded-2xl border border-zinc-300 p-3">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ocean text-[10px] text-cream">✓</span>
                    <p><span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Organiza · tarea </span>Enviar la ficha hoy</p>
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
            No tienes que llegar <span className="italic">con nada memorizado.</span>
          </h2>
          <p data-lx className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-600">
            Ni la información de la propiedad, ni lo que dijo el cliente. CC lo trae, lo escucha y lo guarda por ti.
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

        {/* Una meta en cada llamada */}
        <section id="meta" className="mx-3 mb-24 scroll-mt-24 overflow-hidden rounded-[2rem] bg-ocean px-6 py-20 text-cream sm:px-12">
          <div className="mx-auto max-w-6xl">
            <p data-lx className="font-mono text-xs uppercase tracking-[0.2em] text-beige">Una meta en cada llamada</p>
            <h2 data-lx className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-6xl">
              Cada llamada lleva al cliente <span className="italic text-beige">al siguiente paso.</span>
            </h2>
            <div className="mt-8 grid gap-6 text-cream/75 md:grid-cols-2">
              <p data-lx className="leading-relaxed">
                CC tiene un guion para cada etapa del embudo. Sabe en qué etapa está tu cliente y cuál es la meta de esta
                llamada: si toca planificar la visita, la meta es lograr la visita.
              </p>
              <p data-lx className="leading-relaxed">
                Mientras el cliente habla, el guion se adapta a lo que dice sin perder la meta. Y cuando aparece una
                objeción, CC te da cómo manejarla para llegar al resultado.
              </p>
            </div>

            {/* Embudo animado: la meta avanza de etapa en etapa */}
            <div data-lx className="mt-14">
              <ol className="em-embudo grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                {ETAPAS.map((e, i) => (
                  <li key={e} style={{ "--i": i } as React.CSSProperties} className="em-etapa relative rounded-2xl border border-cream/15 px-4 py-4">
                    <span className="font-mono text-[11px] text-beige">0{i + 1}</span>
                    <p className="mt-3 font-medium">{e}</p>
                    <span className="em-meta mt-2 inline-block rounded-full bg-cream px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ocean">Meta</span>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-sm text-cream/50">Ejemplo: si el cliente está en Onboarding, la meta de la llamada es agendar la visita.</p>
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
              Tu laptop escucha.
              <br />
              <span className="italic text-beige">Tú cierras.</span>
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
              CC no guarda el audio: solo el texto de la llamada, en tu cuenta. Te recomendamos avisarle a tu cliente que
              tomas notas de la llamada.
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
          </div>
          <p data-lx className="text-lg leading-relaxed text-zinc-600">
            Las mejores llamadas empiezan igual: encuentras algo en común con tu cliente y le haces un cumplido sincero.
            CC te ayuda a lograrlo en cada llamada y se encarga del resto.
          </p>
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
                CC está en beta. Estamos abriendo el acceso a pocos brokers para que lo usen en llamadas reales y nos digan qué
                funciona y qué mejorar. Pides tu acceso, lo revisamos y te avisamos.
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
                  ["Conecta tu WhatsApp", "Tus conversaciones y seguimientos en el mismo lugar."],
                  ["Fichas de propiedades", "La información de cada propiedad lista en la llamada."],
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
        <span>Hecho en Panamá para brokers de bienes raíces.</span>
      </footer>
    </div>
  );
}
