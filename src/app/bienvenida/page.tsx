import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Cargando } from "@/components/Cargando";
import { perfilActual, supabaseServidor } from "@/lib/supabase/servidor";
import Bienvenida from "./Bienvenida";

export const metadata: Metadata = { title: "Bienvenida · CC" };

async function Contenido() {
  if (await perfilActual()) redirect("/inicio");
  const { data } = await (await supabaseServidor()).auth.getUser();
  return <Bienvenida correo={data.user?.email ?? ""} />;
}

export default function Page() {
  return (
    <Suspense fallback={<Cargando />}>
      <Contenido />
    </Suspense>
  );
}
