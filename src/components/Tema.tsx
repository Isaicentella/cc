"use client";

import { useState } from "react";

type T = "light" | "dark" | "system";
const OPCIONES: [T, string][] = [["light", "Claro"], ["dark", "Oscuro"], ["system", "Automático"]];

function leer(): T {
  if (typeof document === "undefined") return "system";
  const m = document.cookie.match(/(?:^|; )tema=(dark|light)/);
  return (m?.[1] as T) ?? "system";
}

function aplicar(v: T) {
  document.cookie = `tema=${v}; path=/; max-age=31536000; samesite=lax`;
  const raiz = document.documentElement;
  if (v === "system") raiz.removeAttribute("data-theme");
  else raiz.setAttribute("data-theme", v);
}

// Selector de tema. Se guarda en una cookie y cambia al instante.
export function Tema() {
  const [t, setT] = useState<T>(leer);
  function elegir(v: T) {
    setT(v);
    aplicar(v);
  }
  return (
    <div role="radiogroup" aria-label="Tema" className="grid grid-cols-3 rounded-full bg-zinc-100 p-1 text-sm font-medium">
      {OPCIONES.map(([v, texto]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={t === v}
          onClick={() => elegir(v)}
          suppressHydrationWarning
          className={`rounded-full py-2 transition-colors duration-150 ${t === v ? "bg-white shadow-sm" : "text-zinc-500"}`}
        >
          {texto}
        </button>
      ))}
    </div>
  );
}
