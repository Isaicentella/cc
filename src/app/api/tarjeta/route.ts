import { usuarioPermitido } from "@/lib/supabase/servidor";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { etapaPorId } from "@/lib/embudo";

// Arma la tarjeta de lo que el broker debe decir ahora: un título corto y el
// guion exacto. Responde en streaming para que el título salga cuanto antes.

const MODEL = "gemini-3.5-flash-lite";

type Linea = { quien: "cliente" | "broker"; texto: string };

const ESQUEMA = {
  type: Type.OBJECT,
  properties: {
    titulo: { type: Type.STRING, description: "Qué va a hacer el broker, máximo 6 palabras." },
    guion: { type: Type.STRING, description: "Lo que el broker dice tal cual: 1 a 3 frases cortas." },
    paso: { type: Type.INTEGER, description: "Número del paso del guion de la etapa que cubre esta respuesta (empieza en 1)." },
    siguiente: { type: Type.STRING, description: "Título corto de lo que probablemente viene después." },
  },
  required: ["titulo", "guion", "paso", "siguiente"],
  propertyOrdering: ["titulo", "guion", "paso", "siguiente"],
};

export async function POST(request: Request) {
  if (!(await usuarioPermitido())) return Response.json({ error: "Inicia sesión para usar la app." }, { status: 401 });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return new Response("Falta GEMINI_API_KEY", { status: 500 });

  const body = (await request.json()) as {
    contexto: string;
    etapa: string;
    broker: string;
    historial: Linea[];
  };
  const etapa = etapaPorId(body.etapa);
  const pasos = etapa.pasos.map((p, i) => `${i + 1}) ${p.titulo}: "${p.guion}"`).join("\n");
  const conversacion = body.historial
    .slice(-30)
    .map((l) => `${l.quien === "cliente" ? "Cliente" : "Broker"}: ${l.texto}`)
    .join("\n");

  const instrucciones = `Eres el coach en vivo de un broker de bienes raíces en Panamá (${body.broker}).
El cliente acaba de hablar. Escribe lo que el broker debe decir AHORA.

Reglas:
- El guion es para decirlo tal cual: 1 a 3 frases cortas, español natural de Panamá, trato de usted.
- Responde primero lo que el cliente preguntó o dijo, y luego avanza un paso en el guion de la etapa con UNA pregunta.
- No saludes otra vez si ya hubo saludo. No repitas el nombre del cliente en cada frase.
- No repitas una pregunta que el broker ya hizo. Si el cliente no la contestó, hazla con otras palabras o pasa al siguiente paso.
- Usa SOLO datos del contexto. Si te falta un dato: "No lo tengo a mano, se lo confirmo hoy mismo".
- Ante una objeción sin dato que la responda, pregunta para entender (por ejemplo: "¿Qué tiene el otro que le gustó más?"). No inventes ventajas.
- Nunca digas un precio mínimo ni inventes descuentos.

Etapa: ${etapa.nombre}. Propósito: ${etapa.proposito}
Guion de la etapa (adáptalo, no lo leas literal):
${pasos}`;

  const ai = new GoogleGenAI({ apiKey });
  const stream = await ai.models.generateContentStream({
    model: MODEL,
    contents: `CONTEXTO:\n${body.contexto}\n\nCONVERSACIÓN HASTA AHORA:\n${conversacion}`,
    config: {
      systemInstruction: instrucciones,
      responseMimeType: "application/json",
      responseSchema: ESQUEMA,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
      temperature: 0.4,
    },
  });

  const enc = new TextEncoder();
  return new Response(
    new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (chunk.text) controller.enqueue(enc.encode(chunk.text));
          }
        } catch (e) {
          controller.enqueue(enc.encode(`\n[[error: ${(e as Error).message}]]`));
        }
        controller.close();
      },
    }),
    { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } },
  );
}
