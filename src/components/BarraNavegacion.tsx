import Link from "next/link";
import { Logo } from "@/components/Logo";

// Barra de navegación compartida: a la izquierda en la computadora y arriba
// en el teléfono. El perfil solo tiene dos opciones: Configuraciones y Cerrar sesión.

const ICONOS: Record<string, React.ReactNode> = {
  inicio: <><rect x="3" y="3" width="7" height="9" rx="2" /><rect x="14" y="3" width="7" height="5" rx="2" /><rect x="14" y="12" width="7" height="9" rx="2" /><rect x="3" y="16" width="7" height="5" rx="2" /></>,
  fono: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  persona: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  casa: <path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  embudo: <path d="M3 4h18l-7 8v6l-4 2v-8z" />,
  estudio: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="m10 9 5 3-5 3z" /></>,
  ajustes: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" /></>,
  salir: <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12H9" />,
};

export type Seccion = "inicio" | "llamada" | "propiedades" | "embudo" | "estudio" | "configuracion";

function Icono({ nombre, className = "h-5 w-5" }: { nombre: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONOS[nombre]}
    </svg>
  );
}

function Item({ href, icono, titulo, activo, pronto }: { href: string; icono: string; titulo: string; activo?: boolean; pronto?: boolean }) {
  return (
    <Link
      href={href}
      title={pronto ? `${titulo} · Pronto` : titulo}
      aria-label={titulo}
      aria-current={activo ? "page" : undefined}
      className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-150 ${
        activo ? "bg-black text-white" : pronto ? "text-zinc-400 hover:bg-zinc-100" : "text-zinc-500 hover:bg-zinc-100"
      }`}
    >
      <Icono nombre={icono} />
      {pronto && !activo && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-zinc-300" />}
    </Link>
  );
}

export function BarraNavegacion({ activa }: { activa: Seccion }) {
  return (
    <nav className="flex shrink-0 items-center gap-1 rounded-3xl bg-white px-3 py-2 lg:w-16 lg:flex-col lg:gap-2 lg:px-0 lg:py-4">
      <Link href="/inicio" aria-label="CC, inicio" className="mr-1 lg:mb-3 lg:mr-0">
        <Logo tamano={36} />
      </Link>
      <Item href="/inicio" icono="inicio" titulo="Inicio" activo={activa === "inicio"} />
      <Item href="/llamada" icono="fono" titulo="Llamada en vivo" activo={activa === "llamada"} />
      <Item href="/propiedades" icono="casa" titulo="Propiedades" activo={activa === "propiedades"} pronto />
      <Item href="/embudo" icono="embudo" titulo="Embudo" activo={activa === "embudo"} pronto />
      <div className="mx-1 h-6 w-px bg-zinc-200 lg:mx-0 lg:my-2 lg:h-px lg:w-8" />
      <Item href="/estudio" icono="estudio" titulo="Estudio · revisar llamadas" activo={activa === "estudio"} />

      {/* Perfil: se abre sin JavaScript */}
      <details className="group relative ml-auto lg:ml-0 lg:mt-auto">
        <summary
          title="Tu perfil"
          aria-label="Tu perfil"
          className={`anim-toque flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full transition-colors duration-150 [&::-webkit-details-marker]:hidden ${
            activa === "configuracion" ? "bg-black text-white" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
          }`}
        >
          <Icono nombre="persona" />
        </summary>
        <div className="anim-linea absolute right-0 top-full z-30 mt-2 w-52 rounded-2xl bg-white p-1.5 text-sm text-zinc-900 shadow-xl ring-1 ring-zinc-200 lg:bottom-0 lg:left-full lg:right-auto lg:top-auto lg:ml-3 lg:mt-0">
          <Link href="/configuracion" className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 hover:bg-zinc-100">
            <Icono nombre="ajustes" className="h-4 w-4" /> Configuraciones
          </Link>
          <form action="/auth/salir" method="post">
            <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-150 hover:bg-zinc-100">
              <Icono nombre="salir" className="h-4 w-4" /> Cerrar sesión
            </button>
          </form>
        </div>
      </details>
    </nav>
  );
}
