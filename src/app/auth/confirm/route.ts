import { NextResponse, type NextRequest } from "next/server";
import { supabaseServidor } from "@/lib/supabase/servidor";

// El enlace del correo llega aquí: se canjea por la sesión y se entra a la app.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const supabase = await supabaseServidor();
  let error = null;
  if (code) ({ error } = await supabase.auth.exchangeCodeForSession(code));
  else if (tokenHash) ({ error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "email" }));
  else error = new Error("Enlace incompleto");
  if (error) return NextResponse.redirect(`${origin}/entrar?error=enlace`);
  return NextResponse.redirect(`${origin}/llamada`);
}
