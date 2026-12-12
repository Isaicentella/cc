import { usuarioPermitido } from "@/lib/supabase/servidor";
import { GoogleGenAI, Type } from "@google/genai";
import { EMBUDO, etapaPorId } from "@/lib/embudo";

// Al colgar: resumen, datos nuevos del cliente, tareas y coach.

const MODEL = "gemini-3.5-flash";

type Linea = { quien: "cliente" | "broker"; texto: string };

const ESQUEMA = {
  type: Type.OBJECT,
  properties: {
    resumen: { type: Type.STRING, description: "2 o 3 frases." },
    datosCliente: {
      type: Type.OBJECT,
      properties: {
        busca: { type: Type.STRING },
        presupuesto: { type: Type.STRING },
        pago: { type: Type.STRING },
      },
      required: ["busca", "presupuesto", "pago"],
    },
    tareas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: { tarea: { type: Type.STRING }, cuando: { type: Type.STRING } },
        required: ["tarea", "cuando"],
      },
    },
    coach: {
      type: Type.OBJECT,
      properties: {
        bien: { type: Type.ARRAY, items: { type: Type.STRING } },
        corregir: { type: Type.ARRAY, items: { type: Type.STRING } },
        nota: { type: Type.INTEGER, description: "De 1 a 10." },
      },
      required: ["bien", "corregir", "nota"],
    },
    siguienteEtapa: { type: Type.STRING, enum: EMBUDO.map((e) => e.id) },
  },
  required: ["resumen", "datosCliente", "tareas", "coach", "siguienteEtapa"],
};

export async function POST(request: Request) {
  if (!(await usuarioPermitido())) return Response.json({ error: "Inicia sesión para usar la app." }, { status: 401 });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return Response.json({ error: "Falta GEMINI_API_KEY" }, { status: 500 });

  const body = (await request.json()) as { contexto: string; etapa: string; historial: Linea[] };
  if (!body.historial?.length) return Response.json({ error: "La llamada no tiene transcripción." }, { status: 400 });
  const etapa = etapaPorId(body.etapa);
  const conversacion = body.historial
    .map((l) => `${l.quien === "cliente" ? "Cliente" : "Broker"}: ${l.texto}`)
    .join("\n");

  const ai = new GoogleGenAI({ apiKey });
  const r = await ai.models.generateContent({
    model: MODEL,
    contents: `CONTEXTO:\n${body.contexto}\n\nETAPA DE LA LLAMADA: ${etapa.nombre} (${etapa.proposito})\n\nTRANSCRIPCIÓN:\n${conversacion}`,
    config: {
      systemInstruction: `Eres coach de ventas de bienes raíces en Panamá. Analiza la llamada que acaba de terminar.
- resumen: lo importante en 2 o 3 frases.
- datosCliente: lo que se supo del cliente; si no se supo, escribe "Por descubrir".
- tareas: lo que el broker debe hacer después (enviar fotos, confirmar un dato, agendar), con cuándo (hoy, mañana, una fecha).
- coach: qué hizo bien, qué corregir (concreto y accionable), y una nota de 1 a 10.
- siguienteEtapa: en qué etapa del embudo queda el cliente.
Habla en español simple. No inventes datos que no estén en la llamada o el contexto.`,
      responseMimeType: "application/json",
      responseSchema: ESQUEMA,
      temperature: 0.3,
    },
  });

  try {
    return Response.json(JSON.parse(r.text ?? "{}"));
  } catch {
    return Response.json({ error: "No se pudo leer el resumen." }, { status: 502 });
  }
}
