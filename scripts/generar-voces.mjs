// Genera clips de voz en español (24 kHz PCM → WAV 16 kHz) con gemini-4-live,
// para probar la página sin llamar a nadie. Uso: node scripts/generar-voces.mjs <carpeta>
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { GoogleGenAI, Modality } from "@google/genai";

const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
const key = readFileSync(new URL("../.env.local", import.meta.url), "utf8").match(/GEMINI_API_KEY=(.*)/)[1].trim();
const ai = new GoogleGenAI({ apiKey: key, httpOptions: { apiVersion: "v1beta" } });

const frases = {
  brokerSaludo: { voz: "Kore", texto: "Aló, buenas, habla Isai, de IV Real Estate. ¿Con quién tengo el gusto?" },
  brokerLibre: { voz: "Kore", texto: "Claro que sí, con mucho gusto le cuento todo sobre el apartamento." },
  cliente1: { voz: "Puck", texto: "Hola, buenas tardes. Vi el anuncio del apartamento en San Francisco. ¿Todavía está disponible?" },
  broker1: { voz: "Kore", texto: "Hola, buenas tardes, sí, todavía está disponible. Con gusto le cuento. ¿Con quién tengo el gusto?" },
  cliente2: { voz: "Puck", texto: "Soy Lucas. Oye, ¿cuántos baños tiene? Porque somos varios en la casa." },
  cliente3: { voz: "Puck", texto: "Mmm, doscientos ochenta y cinco mil está un poco alto. ¿En cuánto me lo dejan?" },
};

function wav16k(pcm24) {
  // 24 kHz → 16 kHz (interpolación lineal), 16-bit mono
  const src = new Int16Array(pcm24.buffer, pcm24.byteOffset, pcm24.byteLength / 2);
  const n = Math.floor(src.length * 16000 / 24000);
  const out = Buffer.alloc(44 + n * 2);
  for (let i = 0; i < n; i++) {
    const x = i * 1.5, a = Math.floor(x), f = x - a;
    const v = (src[a] ?? 0) * (1 - f) + (src[a + 1] ?? src[a] ?? 0) * f;
    out.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v))), 44 + i * 2);
  }
  out.write("RIFF", 0); out.writeUInt32LE(36 + n * 2, 4); out.write("WAVE", 8); out.write("fmt ", 12);
  out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22); out.writeUInt32LE(16000, 24);
  out.writeUInt32LE(32000, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write("data", 36); out.writeUInt32LE(n * 2, 40);
  return out;
}

for (const [nombre, { voz, texto }] of Object.entries(frases)) {
  const trozos = [];
  await new Promise(async (done) => {
    const s = await ai.live.connect({
      model: "gemini-4-live",
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voz } } },
        systemInstruction: "Eres un lector. Lee en voz alta, con acento panameño y tono natural de llamada telefónica, EXACTAMENTE el texto que te mandan, sin agregar nada.",
      },
      callbacks: {
        onmessage: (m) => {
          for (const p of m.serverContent?.modelTurn?.parts ?? []) if (p.inlineData?.data) trozos.push(Buffer.from(p.inlineData.data, "base64"));
          if (m.serverContent?.turnComplete) { s.close(); done(); }
        },
        onerror: (e) => { console.log(nombre, "ERROR", e.message); done(); },
      },
    });
    s.sendRealtimeInput({ text: texto });
    setTimeout(done, 20000);
  });
  const pcm = Buffer.concat(trozos);
  writeFileSync(`${dir}/${nombre}.wav`, wav16k(pcm));
  console.log(nombre, (pcm.length / 48000).toFixed(1), "s");
}
