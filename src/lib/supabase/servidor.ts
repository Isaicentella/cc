import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { tieneAcceso } from "./permitido";

export async function supabaseServidor() {
  const almacen = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => almacen.getAll(),
        setAll: (lista) => {
          try {
            lista.forEach(({ name, value, options }) => almacen.set(name, value, options));
          } catch {
            // Desde un Server Component no se pueden escribir cookies; el proxy las renueva.
          }
        },
      },
    },
  );
}

/** Para las rutas /api: devuelve el usuario si tiene sesión y está permitido. */
export async function usuarioPermitido() {
  const supabase = await supabaseServidor();
  const { data } = await supabase.auth.getUser();
  return data.user && (await tieneAcceso(supabase, data.user.email)) ? data.user : null;
}

/** Para las páginas: devuelve el perfil del broker, o null si no completó la bienvenida. */
export async function perfilActual() {
  const supabase = await supabaseServidor();
  const { data } = await supabase.from("perfiles").select("*").maybeSingle();
  return data && data.listo ? (data as import("@/lib/datos").Perfil) : null;
}
