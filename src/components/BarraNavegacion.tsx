"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { aplicarTema, leerTema } from "@/components/Tema";

// Panel lateral de la app.
// Computadora: columna a la izquierda que se abre (íconos + nombres) o se
// recoge (solo íconos); la elección se recuerda en este dispositivo.
// Teléfono: una línea arriba (Menú, marca, tema) y el panel entra desde la
// izquierda sobre la página. Se cierra con «Cerrar», tocando fuera o con Escape.

const ICONOS: Record<string, React.ReactNode> = {
  inicio: <><rect x="3" y="3" width="7" height="9" rx="2" /><rect x="14" y="3" width="7" height="5" rx="2" /><rect x="14" y="12" width="7" height="9" rx="2" /><rect x="3" y="16" width="7" height="5" rx="2" /></>,
  fono: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  persona: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  casa: <path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  embudo: <path d="M3 4h18l-7 8v6l-4 2v-8z" />,
  estudio: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="m10 9 5 3-5 3z" /></>,
  ajustes: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" /></>,
  salir: <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12H9" />,
  sol: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  luna: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />,
  panel: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M9 4v16" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  cerrar: <path d="M6 6l12 12M18 6 6 18" />,
};

export type Seccion = "inicio" | "llamada" | "propiedades" | "embudo" | "estudio" | "configuracion";

const ENLACES: { id: Seccion; href: string; icono: string; titulo: string; pronto?: boolean }[] = [
  { id: "inicio", href: "/inicio", icono: "inicio", titulo: "Inicio" },
  { id: "llamada", href: "/llamada", icono: "fono", titulo: "Llamada en vivo" },
  { id: "propiedades", href: "/propiedades", icono: "casa", titulo: "Propiedades", pronto: true },
  { id: "embudo", href: "/embudo", icono: "embudo", titulo: "Embudo", pronto: true },
  { id: "estudio", href: "/estudio", icono: "estudio", titulo: "Estudio" },
];

function Icono({ nombre, className = "h-5 w-5" }: { nombre: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONOS[nombre]}
    </svg>
  );
}

function useOscuro() {
  const [oscuro, setOscuro] = useState(false);
  useEffect(() => {
    const t = leerTema();
    const sistema = window.matchMedia("(prefers-color-scheme: dark)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- el tema solo se conoce en el navegador
    setOscuro(t === "dark" || (t === "system" && sistema));
  }, []);
  function alternar() {
    const nuevo = !oscuro;
    setOscuro(nuevo);
    aplicarTema(nuevo ? "dark" : "light");
  }
  return { oscuro, alternar };
}

/** Contenido del panel: enlaces, tema y perfil. `abierto` = con nombres. */
function Contenido({ activa, abierto, alCerrar, oscuro, alternar }: { activa?: Seccion; abierto: boolean; alCerrar?: () => void; oscuro: boolean; alternar: () => void }) {
  const fila = (activo: boolean) =>
    `flex h-11 items-center gap-3 rounded-full transition-colors duration-150 ${abierto ? "px-3.5" : "w-11 justify-center"} ${
      activo ? "bg-black text-white" : "text-zinc-600 hover:bg-zinc-100"
    }`;
  return (
    <>
      <div className="flex flex-col gap-1.5">
        {ENLACES.map((e) => (
          <Link key={e.id} href={e.href} onClick={alCerrar} title={abierto ? undefined : e.titulo} aria-current={activa === e.id ? "page" : undefined} className={fila(activa === e.id)}>
            <Icono nombre={e.icono} />
            {abierto && <span className="flex-1 truncate text-[15px]">{e.titulo}</span>}
            {abierto && e.pronto && <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-500">Pronto</span>}
          </Link>
        ))}
      </div>

      <div className="mt-auto flex flex-col gap-1.5 pt-4">
        <button type="button" onClick={alternar} title={abierto ? undefined : oscuro ? "Tema claro" : "Tema oscuro"} className={fila(false)}>
          <Icono nombre={oscuro ? "sol" : "luna"} />
          {abierto && <span className="text-[15px]">{oscuro ? "Tema claro" : "Tema oscuro"}</span>}
        </button>
        <Link href="/configuracion" onClick={alCerrar} title={abierto ? undefined : "Configuraciones"} aria-current={activa === "configuracion" ? "page" : undefined} className={fila(activa === "configuracion")}>
          <Icono nombre="ajustes" />
          {abierto && <span className="text-[15px]">Configuraciones</span>}
        </Link>
        <form action="/auth/salir" method="post">
          <button title={abierto ? undefined : "Cerrar sesión"} className={`${fila(false)} w-full`}>
            <Icono nombre="salir" />
            {abierto && <span className="text-[15px]">Cerrar sesión</span>}
          </button>
        </form>
      </div>
    </>
  );
}

export function BarraNavegacion({ activa }: { activa?: Seccion }) {
  const [abierto, setAbierto] = useState(true); // computadora: con nombres
  const [movil, setMovil] = useState(false); // teléfono: panel visible
  const { oscuro, alternar } = useOscuro();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- preferencia guardada en este dispositivo
    if (localStorage.getItem("cc-panel") === "recogido") setAbierto(false);
  }, []);
  useEffect(() => {
    if (!movil) return;
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setMovil(false);
    window.addEventListener("keydown", tecla);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", tecla);
      document.body.style.overflow = "";
    };
  }, [movil]);

  function plegar() {
    const nuevo = !abierto;
    setAbierto(nuevo);
    localStorage.setItem("cc-panel", nuevo ? "abierto" : "recogido");
  }

  return (
    <>
      {/* Teléfono: línea de arriba */}
      <header className="flex shrink-0 items-center gap-2 rounded-3xl bg-white px-2 py-2 lg:hidden">
        <button type="button" onClick={() => setMovil(true)} className="anim-toque flex h-11 items-center gap-2 rounded-full px-3 text-[15px] font-medium hover:bg-zinc-100" aria-expanded={movil} aria-controls="panel-movil">
          <Icono nombre="menu" /> Menú
        </button>
        <Link href="/inicio" aria-label="CC, inicio" className="mx-auto">
          <Logo tamano={30} conTexto />
        </Link>
        <button type="button" onClick={alternar} aria-label={oscuro ? "Tema claro" : "Tema oscuro"} className="anim-toque flex h-11 w-11 items-center justify-center rounded-full hover:bg-zinc-100">
          <Icono nombre={oscuro ? "sol" : "luna"} />
        </button>
      </header>

      {/* Teléfono: panel que entra desde la izquierda */}
      <div className={`fixed inset-0 z-40 lg:hidden ${movil ? "" : "pointer-events-none"}`} aria-hidden={!movil}>
        <div onClick={() => setMovil(false)} className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${movil ? "opacity-100" : "opacity-0"}`} />
        <nav
          id="panel-movil"
          className={`absolute inset-y-0 left-0 flex w-[min(80vw,300px)] flex-col bg-white p-4 pt-[max(1rem,env(safe-area-inset-top))] transition-[transform,visibility,box-shadow] duration-300 ease-[var(--ease-enter)] ${movil ? "translate-x-0 shadow-2xl" : "invisible -translate-x-full"}`}
        >
          <div className="mb-6 flex items-center justify-between">
            <Logo tamano={32} conTexto />
            <button type="button" onClick={() => setMovil(false)} className="anim-toque flex h-11 items-center gap-1.5 rounded-full px-3 text-sm text-zinc-500 hover:bg-zinc-100">
              <Icono nombre="cerrar" className="h-4 w-4" /> Cerrar
            </button>
          </div>
          <Contenido activa={activa} abierto alCerrar={() => setMovil(false)} oscuro={oscuro} alternar={alternar} />
        </nav>
      </div>

      {/* Computadora: columna que se abre y se recoge */}
      <nav className={`hidden shrink-0 flex-col rounded-3xl bg-white p-3 transition-[width] duration-300 ease-[var(--ease-enter)] lg:flex ${abierto ? "w-60" : "w-[68px]"}`}>
        <div className={`mb-5 flex items-center ${abierto ? "justify-between pl-1.5" : "flex-col gap-3"}`}>
          <Link href="/inicio" aria-label="CC, inicio">
            <Logo tamano={34} conTexto={abierto} />
          </Link>
          <button type="button" onClick={plegar} title={abierto ? "Recoger el panel" : "Abrir el panel"} aria-label={abierto ? "Recoger el panel" : "Abrir el panel"} className="anim-toque flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100">
            <Icono nombre="panel" className="h-4 w-4" />
          </button>
        </div>
        <Contenido activa={activa} abierto={abierto} oscuro={oscuro} alternar={alternar} />
      </nav>
    </>
  );
}
