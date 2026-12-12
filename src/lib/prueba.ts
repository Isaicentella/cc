// Llamada de prueba sin cuenta (solo servidor). Una por persona, 5 minutos.
// La cookie va firmada con una clave que solo conoce el servidor, así nadie
// puede inventarse una prueba. Ver supabase/pruebas.sql.
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { supabaseServidor, usuarioPermitido } from "@/lib/supabase/servidor";

export const SEGUNDOS_PRUEBA = 5 * 60;
const COOKIE = "cc_prueba";

function firmar(texto: string) {
  const clave = process.env.GEMINI_API_KEY ?? "";
  return createHmac("sha256", `cc-prueba:${clave}`).update(texto).digest("hex");
}

async function idDeCookie() {
  const valor = (await cookies()).get(COOKIE)?.value;
  if (!valor) return null;
  const [id, firma] = valor.split(".");
  if (!id || !firma) return null;
  const buena = firmar(id);
  if (firma.length !== buena.length || !timingSafeEqual(Buffer.from(firma), Buffer.from(buena))) return null;
  return id;
}

/** ¿Hay una prueba en curso en este navegador? */
export async function pruebaVigente() {
  const id = await idDeCookie();
  if (!id || !process.env.GEMINI_API_KEY) return false;
  const { data } = await (await supabaseServidor()).rpc("prueba_vigente", { p_id: id });
  return data === true;
}

/** Empieza la prueba si esta persona no la ha usado. Devuelve si puede llamar. */
export async function iniciarPrueba() {
  if (await pruebaVigente()) return true;
  if (!process.env.GEMINI_API_KEY) return false;
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const { data } = await (await supabaseServidor()).rpc("iniciar_prueba", { p_ip: firmar(`ip:${ip}`) });
  if (typeof data !== "string") return false;
  (await cookies()).set(COOKIE, `${data}.${firmar(data)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return true;
}

/** Para /api/tarjeta y /api/resumen: un usuario con acceso o una prueba en curso. */
export async function puedeUsarLlamada() {
  return !!(await usuarioPermitido()) || (await pruebaVigente());
}
