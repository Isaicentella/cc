"use client";

import { useEffect } from "react";

// Aparición de los bloques de la landing al bajar (data-lx). Cada bloque entra
// una vez, con escalones (--i). Sin este script la página se ve completa y quieta.
export function Movimiento() {
  useEffect(() => {
    document.documentElement.classList.add("lx-motion");
    const io = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.isIntersecting && e.target.classList.add("lx-visto")),
      { threshold: 0.15 },
    );
    document.querySelectorAll("[data-lx]").forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      document.documentElement.classList.remove("lx-motion");
    };
  }, []);
  return null;
}
