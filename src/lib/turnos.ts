// Reglas para saber quién habla (cliente o broker) con un solo micrófono, y
// cuándo el broker ya dijo el guion. Funciones puras para poder probarlas.

const VACIAS = new Set(
  "a al con de del el en es la las lo los me mi no o para pero por que se si su sus te tu un una y ya le les nos usted ustedes este esta eso esto muy mas más".split(" "),
);
const RELLENOS = new Set("aja ajá ajam mm mmm ok okay oki claro eh este bueno dale ya si sí no ah oh perfecto listo".split(" "));

export function palabras(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function clave(texto: string) {
  return palabras(texto).filter((p) => !VACIAS.has(p) && p.length > 2);
}

/** Qué parte del guion ya se dijo (0 a 1), por palabras importantes. */
export function cobertura(guion: string, dicho: string) {
  const g = new Set(clave(guion));
  if (!g.size) return 1;
  const d = new Set(clave(dicho));
  let n = 0;
  for (const p of g) if (d.has(p)) n++;
  return n / g.size;
}

/** "Ajá", "sí, claro", "ok": no amerita una tarjeta nueva. */
export function esRelleno(texto: string) {
  const ps = palabras(texto);
  return ps.length <= 3 && ps.every((p) => RELLENOS.has(p));
}

/** ¿El broker ya terminó de decir (su versión de) el guion? */
export function guionTerminado(guion: string, dicho: string) {
  if (cobertura(guion, dicho) >= 0.5) return true;
  // Lo dijo con sus palabras: habló casi tanto como el guion.
  return palabras(dicho).length >= palabras(guion).length * 0.8;
}

/** Volumen promedio de cada voz, para desempatar cuando hay duda. */
export type Volumenes = { broker: number | null; cliente: number | null };

export function actualizarVolumen(v: Volumenes, quien: "broker" | "cliente", nivel: number): Volumenes {
  if (!nivel) return v;
  const previo = v[quien];
  return { ...v, [quien]: previo === null ? nivel : previo * 0.7 + nivel * 0.3 };
}

/** Por volumen: el broker está pegado a la laptop y suena más fuerte que el altavoz. */
export function quienPorVolumen(v: Volumenes, nivel: number): "broker" | "cliente" | null {
  if (v.broker === null || v.cliente === null || !nivel) return null;
  const margen = Math.abs(v.broker - v.cliente) * 0.25;
  if (Math.abs(nivel - v.broker) + margen < Math.abs(nivel - v.cliente)) return "broker";
  if (Math.abs(nivel - v.cliente) + margen < Math.abs(nivel - v.broker)) return "cliente";
  return null;
}

/** Lee campos de un JSON que todavía está llegando a pedazos. */
export function campoParcial(json: string, nombre: string): string | null {
  const m = json.match(new RegExp(`"${nombre}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)`));
  if (!m) return null;
  let crudo = m[1];
  for (let i = 0; i < 3; i++) {
    try {
      return JSON.parse(`"${crudo}"`);
    } catch {
      crudo = crudo.slice(0, -1); // escape a medias
    }
  }
  return m[1];
}

/** Lee una lista de textos que aún se está escribiendo: devuelve solo los elementos completos. */
export function listaParcial(json: string, nombre: string): string[] {
  const m = json.match(new RegExp(`"${nombre}"\\s*:\\s*\\[([^\\]]*)`));
  if (!m) return [];
  const out: string[] = [];
  for (const e of m[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
    try {
      out.push(JSON.parse(`"${e[1]}"`));
    } catch {}
  }
  return out;
}

export function numeroParcial(json: string, nombre: string): number | null {
  const m = json.match(new RegExp(`"${nombre}"\\s*:\\s*(\\d+)`));
  return m ? Number(m[1]) : null;
}

/** Rellena {broker}, {dia1}, {dia2} en los guiones base. */
export function rellenar(guion: string, broker: string, hoy = new Date()) {
  const dias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const prox: string[] = [];
  for (let i = 1; prox.length < 2 && i < 8; i++) {
    const d = new Date(hoy);
    d.setDate(d.getDate() + i);
    if (d.getDay() !== 0) prox.push(dias[d.getDay()]); // sin domingos
  }
  return guion.replaceAll("{broker}", broker).replaceAll("{dia1}", prox[0]).replaceAll("{dia2}", prox[1]);
}
