import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { EMBUDO } from "@/lib/embudo";
import { supabaseServidor, usuarioPermitido } from "@/lib/supabase/servidor";

// Llamada entrante: mientras el cliente habla, CC averigua qué tipo de llamada
// es, quién llama y qué le interesa, y si ya está en los clientes del broker.
// Los clientes se leen aquí, en el servidor, con la sesión del broker (RLS).

const MODEL = "gemini-3.5-flash-lite";
const ETAPAS = EMBUDO.map((e) => e.id);

const ESQUEMA = {
  type: Type.OBJECT,
  properties: {
    tipo: { type: Type.STRING, description: "Qué tipo de llamada es, en pocas palabras para el broker: «Cliente nuevo interesado en una propiedad», «Seguimiento después de la visita», «Quiere hacer una oferta»…" },
    etapa: { type: Type.STRING, enum: ETAPAS, description: "Etapa del embudo que corresponde a esta llamada. Una persona que llama por primera vez por una propiedad es onboarding." },
    nombre: { type: Type.STRING, description: "Nombre del cliente tal como lo dijo. Vacío si aún no lo dijo." },
    telefono: { type: Type.STRING, description: "Teléfono si lo dijo. Vacío si no." },
    propiedad: { type: Type.STRING, description: "La propiedad o el anuncio por el que llama, con sus palabras (zona, proyecto, tipo). Vacío si no lo dijo." },
    busca: { type: Type.STRING, description: "Qué busca, corto. Vacío si no se sabe." },
    presupuesto: { type: Type.STRING, description: "Presupuesto si lo dijo. Vacío si no." },
    pago: { type: Type.STRING, description: "Cómo pagaría (contado, hipoteca) si lo dijo. Vacío si no." },
    coincideId: { type: Type.STRING, description: "El id del cliente de la lista que es esta misma persona (mismo nombre o teléfono). Vacío si no está o no es seguro." },
  },
  required: ["tipo", "etapa", "nombre", "telefono", "propiedad", "busca", "presupuesto", "pago", "coincideId"],
};

type Linea = { quien: "cliente" | "broker"; texto: string };

export async function POST(req: Request) {
  if (!(await usuarioPermitido())) return Response.json({ error: "Sin acceso." }, { status: 401 });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return Response.json({ error: "Falta GEMINI_API_KEY" }, { status: 500 });
  const b = (await req.json().catch(() => null)) as { lineas?: Linea[] } | null;
  const lineas = (b?.lineas ?? []).slice(-30);
  if (!lineas.length) return Response.json({ error: "Sin conversación." }, { status: 400 });

  const { data: clientes } = await (await supabaseServidor())
    .from("contactos")
    .select("id,nombre,telefono,busca")
    .order("actualizado", { ascending: false })
    .limit(300);
  const lista = (clientes ?? []).map((c) => `${c.id} | ${c.nombre} | ${c.telefono || "-"} | ${c.busca || "-"}`).join("\n") || "(sin clientes guardados)";
  const conversacion = lineas.map((l) => `${l.quien === "cliente" ? "Cliente" : "Broker"}: ${l.texto}`).join("\n");

  const ai = new GoogleGenAI({ apiKey });
  const r = await ai.models.generateContent({
    model: MODEL,
    contents: `CLIENTES DEL BROKER (id | nombre | teléfono | qué busca):\n${lista}\n\nCONVERSACIÓN HASTA AHORA:\n${conversacion}`,
    config: {
      systemInstruction:
        "Ayudas a un broker de bienes raíces en Panamá durante una llamada que le entró. " +
        "Di qué tipo de llamada es, quién llama y qué le interesa, solo con lo que se dijo. No inventes datos. " +
        "Si la persona ya está en la lista de clientes (mismo nombre o mismo teléfono), pon su id en coincideId.",
      responseMimeType: "application/json",
      responseSchema: ESQUEMA,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
      temperature: 0.2,
    },
  });
  try {
    const d = JSON.parse(r.text ?? "{}");
    // Solo se acepta un id que de verdad esté en la lista.
    const igual = (clientes ?? []).find((c) => c.id === d.coincideId);
    d.coincideId = igual ? igual.id : "";
    d.coincideNombre = igual ? igual.nombre : "";
    return Response.json(d);
  } catch {
    return Response.json({ error: "No se pudo leer la respuesta." }, { status: 502 });
  }
}
