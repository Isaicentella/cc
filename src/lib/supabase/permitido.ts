import type { SupabaseClient } from "@supabase/supabase-js";

/** Correos con acceso fijo a la app (variable ALLOWED_EMAILS, separados por coma). */
export function correoPermitido(correo?: string | null) {
  if (!correo) return false;
  const lista = (process.env.ALLOWED_EMAILS ?? "").split(",").map((c) => c.trim().toLowerCase()).filter(Boolean);
  return lista.includes(correo.toLowerCase());
}

/**
 * ¿Esta persona tiene acceso a la beta? Sí si su correo está en ALLOWED_EMAILS
 * o si Isai aprobó su solicitud (tabla public.solicitudes, ver supabase/beta.sql).
 */
export async function tieneAcceso(supabase: SupabaseClient, correo?: string | null) {
  if (!correo) return false;
  if (correoPermitido(correo)) return true;
  const { data } = await supabase.rpc("mi_acceso");
  return data === true;
}
