/** Correos con acceso a la app (variable ALLOWED_EMAILS, separados por coma). */
export function correoPermitido(correo?: string | null) {
  if (!correo) return false;
  const lista = (process.env.ALLOWED_EMAILS ?? "").split(",").map((c) => c.trim().toLowerCase()).filter(Boolean);
  return lista.includes(correo.toLowerCase());
}
