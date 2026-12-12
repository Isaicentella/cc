// Convierte el micrófono (Float32, ya a 16 kHz por el AudioContext) en
// trozos PCM de 16 bits de 100 ms y los manda a la página.
// - El audio que va a Gemini se amplifica con un recorte suave (tanh), para
//   que la voz del cliente por el altavoz se entienda sin saturar la del broker.
// - El volumen ("level") se mide ANTES de amplificar: sirve para distinguir
//   la voz cercana (broker) de la del altavoz (cliente).
const GANANCIA = 3;
const NORMA = Math.tanh(GANANCIA);

class PcmCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = new Int16Array(1600);
    this.pos = 0;
    this.sum = 0;
  }

  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) {
      const crudo = ch[i];
      this.sum += crudo * crudo;
      const s = Math.tanh(crudo * GANANCIA) / NORMA;
      this.buffer[this.pos++] = s < 0 ? s * 0x8000 : s * 0x7fff;
      if (this.pos === this.buffer.length) {
        const level = Math.sqrt(this.sum / this.buffer.length);
        this.port.postMessage({ pcm: this.buffer.buffer.slice(0), level });
        this.pos = 0;
        this.sum = 0;
      }
    }
    return true;
  }
}

registerProcessor("pcm-capture", PcmCapture);
