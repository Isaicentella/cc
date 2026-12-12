import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Cargando } from "@/components/Cargando";
import { perfilActual, supabaseServidor } from "@/lib/supabase/servidor";
import Configuracion from "./Configuracion";

export const metadata: Metadata = { title: "Configuraciones · CC" };

async function Contenido() {
  const perfil = await perfilActual();
  if (!perfil) redirect("/bienvenida");
  const { data } = await (await supabaseServidor()).auth.getUser();
  return <Configuracion perfil={perfil} correo={data.user?.email ?? ""} />;
}

export default function Page() {
  return (
    <Suspense fallback={<Cargando />}>
      <Contenido />
    </Suspense>
  );
}
