import { headers } from "next/headers";
import { createHash } from "node:crypto";
import { supabaseServidor } from "@/lib/supabase/servidor";

// Guarda una solicitud de acceso a la beta. No manda nada a nadie:
// Isai las revisa en /solicitudes y avisa él mismo a quien apruebe.

const corto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return Response.json({ error: "Datos incompletos." }, { status: 400 });
  // Campo trampa: las personas no lo ven; los robots lo llenan.
  if (corto(b.web, 10)) return Response.json({ estado: "ok" });
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const { data, error } = await (await supabaseServidor()).rpc("solicitar_acceso", {
    p_nombre: corto(b.nombre, 120),
    p_correo: corto(b.correo, 200),
    p_telefono: corto(b.telefono, 40),
    p_agencia: corto(b.agencia, 120),
    p_llamadas: corto(b.llamadas, 40),
    p_mensaje: corto(b.mensaje, 1000),
    p_ip: createHash("sha256").update(`cc-beta:${ip}`).digest("hex"),
  });
  if (error) return Response.json({ error: "No se pudo guardar. Prueba otra vez." }, { status: 500 });
  if (data === "datos") return Response.json({ error: "Revisa tu nombre y tu correo." }, { status: 400 });
  if (data === "limite") return Response.json({ error: "Recibimos muchas solicitudes. Prueba más tarde." }, { status: 429 });
  return Response.json({ estado: data }); // "ok" o "ya"
}
