import { usuarioPermitido } from "@/lib/supabase/servidor";
import { GoogleGenAI } from "@google/genai";

// Crea un token efímero para escuchar la llamada con el modelo de
// transcripción en vivo. La clave real (GEMINI_API_KEY) se queda en el
// servidor; el navegador solo recibe un token de un uso.

const MODEL = "gemini-transcribe-live-1";

// Palabras que el transcriptor debe reconocer bien.
const VOCABULARIO = [
  "San Francisco", "Costa del Este", "Vía Porras", "Calle 50", "Parque Omar",
  "walk-in clóset", "línea blanca", "mantenimiento", "estacionamientos",
  "promesa de compraventa", "hipoteca", "IV Real Estate",
];

export async function POST() {
  if (!(await usuarioPermitido())) return Response.json({ error: "Inicia sesión para usar la app." }, { status: 401 });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "Falta GEMINI_API_KEY en web/.env.local" }, { status: 500 });
  }

  const ai = new GoogleGenAI({ apiKey, httpOptions: { apiVersion: "v1beta" } });
  const ahora = Date.now();
  const config = {
    inputAudioTranscription: { customVocabulary: VOCABULARIO },
    contextWindowCompression: { slidingWindow: {} },
  };

  const token = await ai.authTokens.create({
    config: {
      uses: 1,
      expireTime: new Date(ahora + 60 * 60 * 1000).toISOString(),
      newSessionExpireTime: new Date(ahora + 2 * 60 * 1000).toISOString(),
      liveConnectConstraints: { model: MODEL, config },
    },
  });

  return Response.json({ token: token.name, model: MODEL, config });
}
