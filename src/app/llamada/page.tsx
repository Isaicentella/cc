import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/Cargando";
import { redirect } from "next/navigation";
import { nombreBroker, type Contacto } from "@/lib/datos";
import { perfilActual, supabaseServidor } from "@/lib/supabase/servidor";
import Llamada from "./Llamada";

export const metadata: Metadata = { title: "Llamada · CC" };

const ESTILOS: Record<string, string> = {
  cercano: "Estilo del broker: cercano y cálido (siempre de usted).",
  formal: "Estilo del broker: formal y directo (siempre de usted).",
};

type Busqueda = Promise<{ contacto?: string; entrante?: string }>;

async function Contenido({ searchParams }: { searchParams: Busqueda }) {
  const perfil = await perfilActual();
  if (!perfil) redirect("/bienvenida");
  const { contacto: id, entrante } = await searchParams;
  let contacto: Contacto | null = null;
  if (id) {
    const { data } = await (await supabaseServidor()).from("contactos").select("*").eq("id", id).maybeSingle();
    contacto = (data as Contacto) ?? null;
  }
  const estilo = [ESTILOS[perfil.estilo] ?? "", perfil.zona && `Zona del broker: ${perfil.zona}.`, perfil.enfoque && `Trabaja sobre todo: ${perfil.enfoque}.`]
    .filter(Boolean)
    .join(" ");
  const esEntrante = !contacto && entrante === "1";
  return <Llamada key={contacto?.id ?? (esEntrante ? "entrante" : "practica")} broker={nombreBroker(perfil)} estiloBroker={estilo} contacto={contacto} entrante={esEntrante} />;
}

export default function Page({ searchParams }: { searchParams: Busqueda }) {
  return (
    <Suspense fallback={<Cargando />}>
      <Contenido searchParams={searchParams} />
    </Suspense>
  );
}
