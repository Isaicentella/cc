import { puedeUsarLlamada } from "@/lib/prueba";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { etapaPorId } from "@/lib/embudo";

// Arma la tarjeta de lo que el broker debe decir ahora: el tema de la respuesta
// como título, el guion exacto y unos datos en viñetas. Responde en streaming
// para que el título salga cuanto antes.

const MODEL = "gemini-3.5-flash-lite";

type Linea = { quien: "cliente" | "broker"; texto: string };

const ESQUEMA = {
  type: Type.OBJECT,
  properties: {
    titulo: { type: Type.STRING, description: "El tema de la respuesta, como un título: «Qué incluye el mantenimiento», «Forma de pago», «Agendar la visita». Máximo 6 palabras. No es una orden al broker." },
    guion: { type: Type.STRING, description: "Las palabras exactas que el broker le dice al cliente, tal cual: 1 a 3 frases cortas, trato de usted." },
    puntos: { type: Type.ARRAY, items: { type: Type.STRING }, description: "De 0 a 4 datos clave del contexto que apoyan la respuesta, muy cortos (2 a 5 palabras cada uno, sin punto final). Lista vacía si no hay datos que listar." },
    paso: { type: Type.INTEGER, description: "Número del paso del guion de la etapa que cubre esta respuesta (empieza en 1)." },
    siguiente: { type: Type.STRING, description: "Título corto de lo que probablemente viene después." },
  },
  required: ["titulo", "guion", "puntos", "paso", "siguiente"],
  propertyOrdering: ["titulo", "guion", "puntos", "paso", "siguiente"],
};

export async function POST(request: Request) {
  if (!(await puedeUsarLlamada())) return Response.json({ error: "Inicia sesión para usar la app." }, { status: 401 });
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
- El título nombra el tema de lo que se responde («Qué incluye el mantenimiento»), no le da órdenes al broker.
- El guion es para decirlo tal cual: 1 a 3 frases cortas, español natural de Panamá, trato de usted.
- El guion responde con los datos principales (por ejemplo: "Incluye seguridad las 24 horas, piscina y gimnasio"), nunca con frases vagas como "cubre varios servicios".
- En "puntos" pon los datos del contexto que respaldan el guion (por ejemplo: «Seguridad 24/7», «Piscina y gimnasio»), para que el broker los explique a su manera. Solo datos reales del contexto.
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
