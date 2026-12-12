import Link from "next/link";

// Barra fina de la izquierda, compartida por todas las pantallas.

const ICONOS: Record<string, React.ReactNode> = {
  inicio: <><rect x="3" y="3" width="7" height="9" rx="2" /><rect x="14" y="3" width="7" height="5" rx="2" /><rect x="14" y="12" width="7" height="9" rx="2" /><rect x="3" y="16" width="7" height="5" rx="2" /></>,
  fono: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  persona: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  casa: <path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  embudo: <path d="M3 4h18l-7 8v6l-4 2v-8z" />,
  estudio: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="m10 9 5 3-5 3z" /></>,
};

type Seccion = "inicio" | "llamada" | "estudio";

function Icono({ nombre }: { nombre: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {ICONOS[nombre]}
    </svg>
  );
}

function Item({ href, icono, titulo, activo }: { href?: string; icono: string; titulo: string; activo?: boolean }) {
  const clase = `flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
    activo ? "bg-black text-white" : href ? "text-zinc-500 hover:bg-zinc-100" : "text-zinc-300"
  }`;
  if (!href) return <span title={titulo} className={clase}><Icono nombre={icono} /></span>;
  return (
    <Link href={href} title={titulo} className={clase}>
      <Icono nombre={icono} />
    </Link>
  );
}

export function BarraNavegacion({ activa }: { activa: Seccion }) {
  return (
    <nav className="hidden w-16 shrink-0 flex-col items-center gap-2 rounded-3xl bg-white py-4 lg:flex">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-black text-sm font-bold text-white">CC</div>
      <Item href="/inicio" icono="inicio" titulo="Inicio" activo={activa === "inicio"} />
      <Item href="/llamada" icono="fono" titulo="Llamada en vivo" activo={activa === "llamada"} />
      <Item icono="casa" titulo="Propiedades (pronto)" />
      <Item icono="embudo" titulo="Embudo (pronto)" />
      <div className="my-2 h-px w-8 bg-zinc-200" />
      <Item href="/estudio" icono="estudio" titulo="Estudio · revisar llamadas" activo={activa === "estudio"} />
      <form action="/auth/salir" method="post" className="mt-auto">
        <button title="Salir" className="anim-toque flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-xs font-semibold hover:bg-zinc-200">
          IC
        </button>
      </form>
    </nav>
  );
}
