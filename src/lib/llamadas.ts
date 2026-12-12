// Llamadas guardadas para revisarlas en Estudio. Viven en Supabase (tabla
// public.llamadas) y cada broker ve solo las suyas (reglas RLS).
// No se guarda audio: solo la transcripción, las tarjetas y el resumen.

import { supabaseNavegador } from "@/lib/supabase/navegador";

export type LineaGuardada = { quien: "cliente" | "broker"; texto: string; t: number };
export type TarjetaGuardada = { titulo: string; guion: string; t: number; msVoz: number | null };
export type ResumenGuardado = {
  resumen: string;
  datosCliente: { busca: string; presupuesto: string; pago: string };
  tareas: { tarea: string; cuando: string }[];
  coach: { bien: string[]; corregir: string[]; nota: number };
  siguienteEtapa: string;
};

export type LlamadaGuardada = {
  id: string;
  fecha: string; // ISO
  duracion: number; // segundos
  cliente: string;
  propiedad: string;
  etapa: string;
  lineas: LineaGuardada[];
  tarjetas: TarjetaGuardada[];
  resumen: ResumenGuardado | null;
  contacto_id?: string | null;
};

const CAMPOS = "id, fecha, duracion, cliente, propiedad, etapa, lineas, tarjetas, resumen, contacto_id";

export async function leerLlamadas(): Promise<LlamadaGuardada[]> {
  const { data, error } = await supabaseNavegador()
    .from("llamadas")
    .select(CAMPOS)
    .order("fecha", { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  return data as LlamadaGuardada[];
}

/** Guarda una llamada nueva y devuelve su id. */
export async function guardarLlamada(ll: Omit<LlamadaGuardada, "id">): Promise<string> {
  const { data, error } = await supabaseNavegador().from("llamadas").insert(ll).select("id").single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

export async function ponerResumen(id: string, resumen: ResumenGuardado) {
  const { error } = await supabaseNavegador().from("llamadas").update({ resumen }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function borrarLlamada(id: string) {
  const { error } = await supabaseNavegador().from("llamadas").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export function reloj(seg: number) {
  const s = Math.max(0, Math.round(seg));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
