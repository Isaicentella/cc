import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Cargando } from "@/components/Cargando";
import { perfilActual } from "@/lib/supabase/servidor";
import Inicio from "./Inicio";

export const metadata: Metadata = { title: "Inicio · CC" };

async function Contenido() {
  const perfil = await perfilActual();
  if (!perfil) redirect("/bienvenida");
  return <Inicio perfil={perfil} />;
}

export default function Page() {
  return (
    <Suspense fallback={<Cargando />}>
      <Contenido />
    </Suspense>
  );
}
