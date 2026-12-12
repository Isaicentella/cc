// Convierte una llamada en un archivo Markdown (.md) para descargarla y
// llevarla a otras herramientas (notas, Notion, Obsidian, un correo…).

import { etapaPorId } from "@/lib/embudo";
import type { LineaGuardada, ResumenGuardado } from "@/lib/llamadas";

type Datos = {
  fecha: string; // ISO
  duracion: number; // segundos
  cliente: string;
  propiedad: string;
  etapa: string;
  lineas: Pick<LineaGuardada, "quien" | "texto" | "t">[];
  resumen: ResumenGuardado | null;
};

const reloj = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function llamadaAMarkdown(d: Datos): string {
  const fecha = new Date(d.fecha);
  const dia = fecha.toLocaleDateString("es-PA", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const hora = fecha.toLocaleTimeString("es-PA", { hour: "numeric", minute: "2-digit" });
  const md: string[] = [
    `# Llamada con ${d.cliente}`,
    "",
    `- **Fecha:** ${dia}, ${hora}`,
    `- **Duración:** ${reloj(d.duracion)}`,
    `- **Etapa:** ${etapaPorId(d.etapa).nombre}`,
    `- **Propiedad:** ${d.propiedad}`,
  ];
  const r = d.resumen;
  if (r) {
    md.push("", "## Resumen", "", r.resumen);
    md.push("", "## Datos del cliente", "", `- **Busca:** ${r.datosCliente.busca}`, `- **Presupuesto:** ${r.datosCliente.presupuesto}`, `- **Pago:** ${r.datosCliente.pago}`);
    if (r.tareas.length) md.push("", "## Tareas", "", ...r.tareas.map((t) => `- [ ] ${t.tarea}${t.cuando ? ` (${t.cuando})` : ""}`));
    md.push("", `**Siguiente etapa:** ${etapaPorId(r.siguienteEtapa).nombre} · **Nota de la llamada:** ${r.coach.nota}/10`);
  }
  md.push("", "## Transcripción", "");
  for (const l of d.lineas) md.push(`**[${reloj(l.t)}] ${l.quien === "cliente" ? "Cliente" : "Tú"}:** ${l.texto}`, "");
  md.push("---", "Hecho con CC, tu asistente de ventas en vivo.", "");
  return md.join("\n");
}

/** Descarga un texto como archivo .md en el navegador. */
export function descargarMarkdown(d: Datos) {
  const nombre = `llamada-${d.cliente}-${d.fecha.slice(0, 10)}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-");
  const url = URL.createObjectURL(new Blob([llamadaAMarkdown(d)], { type: "text/markdown;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${nombre}.md`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
