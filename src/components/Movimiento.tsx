"use client";

import { useEffect } from "react";

// Respaldo de las animaciones de scroll de la landing para navegadores sin
// animation-timeline. Sin este script la página se ve completa y quieta.
export function Movimiento() {
  useEffect(() => {
    if (CSS.supports("animation-timeline: view()")) return;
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
