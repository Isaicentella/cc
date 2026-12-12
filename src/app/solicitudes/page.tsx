import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Cargando } from "@/components/Cargando";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { Solicitudes, type Solicitud } from "./Solicitudes";

export const metadata: Metadata = { title: "Solicitudes de la beta · CC" };

// Solo para admins (tabla public.admins): ver quién pidió acceso y aprobarlo.
async function Contenido() {
  const supabase = await supabaseServidor();
  const { data: admin } = await supabase.rpc("es_admin");
  if (admin !== true) redirect("/inicio");
  const { data } = await supabase.rpc("listar_solicitudes");
  return <Solicitudes iniciales={(data ?? []) as Solicitud[]} />;
}

export default function Page() {
  return (
    <Suspense fallback={<Cargando />}>
      <Contenido />
    </Suspense>
  );
}
