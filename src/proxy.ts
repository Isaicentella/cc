import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { correoPermitido } from "@/lib/supabase/permitido";

// Renueva la sesión de Supabase y manda a /entrar a quien no la tiene.
// La portada (/) es pública: es la landing page.
// Las rutas /api comprueban el usuario por su cuenta (usuarioPermitido).
const PUBLICAS = ["/entrar", "/auth", "/probar"];

export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (lista) => {
          lista.forEach(({ name, value }) => request.cookies.set(name, value));
          respuesta = NextResponse.next({ request });
          lista.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options));
        },
      },
    },
  );
  const { data } = await supabase.auth.getUser();
  const ruta = request.nextUrl.pathname;
  const permitido = !!data.user && correoPermitido(data.user.email);
  const vista = process.env.NODE_ENV === "development" && ruta.startsWith("/vista/");
  const publica = ruta === "/" || vista || PUBLICAS.some((p) => ruta.startsWith(p));
  if (!permitido && !ruta.startsWith("/api") && !publica) {
    const url = request.nextUrl.clone();
    url.pathname = "/entrar";
    url.search = data.user ? "?error=permiso" : "";
    return NextResponse.redirect(url);
  }
  return respuesta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|js)$).*)"],
};
