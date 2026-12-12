// Perfil, contactos y tareas en Supabase (desde el navegador). RLS: cada
// broker ve y cambia solo lo suyo.
import { supabaseNavegador } from "@/lib/supabase/navegador";

export type Perfil = {
  user_id: string;
  nombre: string;
  agencia: string;
  zona: string;
  enfoque: string;
  estilo: string;
  listo: boolean;
};

export type Contacto = {
  id: string;
  nombre: string;
  telefono: string;
  origen: string;
  etapa: string;
  busca: string;
  presupuesto: string;
  pago: string;
  notas: { fecha: string; texto: string }[];
  actualizado: string;
};

export type Tarea = {
  id: string;
  contacto_id: string | null;
  llamada_id: string | null;
  tarea: string;
  cuando: string;
  hecha: boolean;
  creada: string;
};

const db = () => supabaseNavegador();

function ok<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data;
}

export async function guardarPerfil(p: Omit<Perfil, "user_id">) {
  ok(await db().from("perfiles").upsert(p));
}

export async function leerContactos(): Promise<Contacto[]> {
  return ok(await db().from("contactos").select("*").order("actualizado", { ascending: false }).limit(500)) as Contacto[];
}

export async function leerContacto(id: string): Promise<Contacto> {
  return ok(await db().from("contactos").select("*").eq("id", id).single()) as Contacto;
}

export async function crearContacto(c: Partial<Contacto> & { nombre: string }): Promise<Contacto> {
  return ok(await db().from("contactos").insert(c).select("*").single()) as Contacto;
}

export async function actualizarContacto(id: string, c: Partial<Contacto>) {
  ok(await db().from("contactos").update({ ...c, actualizado: new Date().toISOString() }).eq("id", id));
}

export async function leerTareasPendientes(): Promise<Tarea[]> {
  return ok(await db().from("tareas").select("*").eq("hecha", false).order("creada", { ascending: false }).limit(300)) as Tarea[];
}

export async function crearTareas(t: Omit<Tarea, "id" | "hecha" | "creada">[]) {
  if (t.length) ok(await db().from("tareas").insert(t));
}

export async function marcarTarea(id: string, hecha: boolean) {
  ok(await db().from("tareas").update({ hecha }).eq("id", id));
}

/** Nombre con el que el coach presenta al broker en el saludo. */
export function nombreBroker(p: Pick<Perfil, "nombre" | "agencia">) {
  const nombre = p.nombre.trim().split(" ")[0] || "su broker";
  return p.agencia.trim() ? `${nombre}, de ${p.agencia.trim()}` : nombre;
}
