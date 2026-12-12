import { Logo } from "@/components/Logo";

// Pantalla mientras se lee la sesión y el perfil del servidor.
export function Cargando() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-200/70">
      <Logo tamano={56} className="animate-pulse" />
    </main>
  );
}
