"use client";

import { useEffect, useRef, useState } from "react";
import { GoogleGenAI, type LiveServerMessage, type Session } from "@google/genai";
import { CLIENTE, PROPIEDAD, contextoTexto, type Cliente } from "@/lib/demo";
import { actualizarContacto, crearContacto, crearTareas, leerContacto, type Contacto } from "@/lib/datos";
import { EMBUDO, etapaPorId } from "@/lib/embudo";
import { guardarLlamada, ponerResumen } from "@/lib/llamadas";
import { descargarMarkdown } from "@/lib/markdown";
import Link from "next/link";
import { BarraNavegacion } from "@/components/BarraNavegacion";
import { Logo } from "@/components/Logo";
import {
  actualizarVolumen,
  campoParcial,
  listaParcial,
  esRelleno,
  guionTerminado,
  cobertura,
  numeroParcial,
  palabras,
  quienPorVolumen,
  rellenar,
  type Volumenes,
} from "@/lib/turnos";

// Pantalla de llamada. Ritmo por turnos:
// 1) habla el cliente → 2) sale la tarjeta (título + guion) → 3) el broker la
// dice → 4) se vuelve a escuchar al cliente. La tarjeta no cambia mientras
// es tu turno.

type Quien = "cliente" | "broker";
type Linea = { id: number; quien: Quien; texto: string; t: number };
type Tarjeta = {
  id: number;
  titulo: string;
  guion: string;
  puntos: string[];
  paso: number | null;
  siguiente: string;
  completa: boolean;
  msVoz: number | null;
  msTexto: number | null;
  t: number; // segundo de la llamada en que salió
};
type Pedido = {
  id: number;
  ctrl: AbortController;
  base: string; // lo que dijo el cliente cuando se pidió
  json: string;
  visible: boolean; // false = adelantada, todavía no se muestra
  mostrada: boolean;
  tVisible: number;
  ultimaVoz: number;
  terminado: boolean;
};
type Fase = "inactivo" | "conectando" | "escuchando" | "pensando" | "tu_turno" | "terminada";
type Resumen = {
  resumen: string;
  datosCliente: { busca: string; presupuesto: string; pago: string };
  tareas: { tarea: string; cuando: string }[];
  coach: { bien: string[]; corregir: string[]; nota: number };
  siguienteEtapa: string;
};

const UMBRAL_VOZ = 0.015;
const usd = (n: number) => `US$${n.toLocaleString("en-US")}`;

function aBase64(buf: ArrayBuffer) {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

function mismoTexto(a: string, b: string) {
  const x = palabras(a).join(" ");
  const y = palabras(b).join(" ");
  return x === y;
}

function mediana(xs: number[]) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}

function tipoVad(m: LiveServerMessage): "inicio" | "fin" | null {
  const raw = JSON.stringify([m.voiceActivity, m.voiceActivityDetectionSignal]);
  if (raw.includes("ACTIVITY_START") || raw.includes("START_OF_SPEECH")) return "inicio";
  if (raw.includes("ACTIVITY_END") || raw.includes("END_OF_SPEECH")) return "fin";
  return null;
}

const ETIQUETA_FASE: Record<Fase, string> = {
  inactivo: "Sin llamada",
  conectando: "Conectando…",
  escuchando: "Escuchando al cliente",
  pensando: "Preparando tu respuesta…",
  tu_turno: "Te toca: di el guion",
  terminada: "Llamada terminada",
};

/** Lo que CC averigua en una llamada entrante (ver /api/identificar). */
type Deteccion = {
  tipo: string;
  etapa: string;
  nombre: string;
  telefono: string;
  propiedad: string;
  busca: string;
  presupuesto: string;
  pago: string;
  coincideId: string;
  coincideNombre: string;
};

type FuenteAudio = "altavoz" | "computadora";

type Props = {
  broker: string; // "Isai, de IV Real Estate": así lo presenta el saludo
  estiloBroker: string; // texto para el contexto del coach
  contacto: Contacto | null; // null = llamada de práctica
  prueba?: boolean; // llamada de prueba sin cuenta: 5 minutos y no guarda nada
  entrante?: boolean; // te llama alguien: CC averigua quién es y crea o usa su ficha
};

const SEGUNDOS_PRUEBA = 5 * 60;

function aCliente(c: Contacto): Cliente {
  return {
    nombre: c.nombre,
    telefono: c.telefono || "Sin teléfono",
    origen: c.origen || "Sin origen",
    etapa: c.etapa,
    busca: c.busca,
    presupuesto: c.presupuesto,
    pago: c.pago,
    notas: c.notas,
  };
}

export default function Llamada({ broker, estiloBroker, contacto, prueba = false, entrante = false }: Props) {
  const inicial = contacto ? aCliente(contacto) : CLIENTE;
  const [cliente, setCliente] = useState<Cliente>(inicial);
  const [etapaId, setEtapaId] = useState(inicial.etapa);
  const [fase, setFaseState] = useState<Fase>("inactivo");
  const [error, setError] = useState("");
  const [nivel, setNivel] = useState(0);
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [provisional, setProvisional] = useState<{ quien: Quien; texto: string } | null>(null);
  const [tarjeta, setTarjeta] = useState<Tarjeta | null>(null);
  const [dichas, setDichas] = useState<Tarjeta[]>([]);
  const [segundos, setSegundos] = useState(0);
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [cargandoResumen, setCargandoResumen] = useState(false);
  const [pestana, setPestana] = useState<"cliente" | "propiedad">("cliente");
  const [autoTurnos, setAutoTurnos] = useState(true);
  const [fuenteAudio, setFuenteAudio] = useState<FuenteAudio>("altavoz");
  // Llamada entrante: la ficha que se usa (la elegida, la encontrada o la nueva).
  const [contactoActivo, setContactoActivo] = useState<Contacto | null>(contacto);
  const [deteccion, setDeteccion] = useState<Deteccion | null>(null);
  const [guardandoFicha, setGuardandoFicha] = useState(false);
  const identificando = useRef({ enCurso: false, ultimo: 0, delCliente: 0, etapaPuesta: false });

  const etapa = etapaPorId(etapaId);
  const contexto = `${contextoTexto(cliente, PROPIEDAD)}\n\nBROKER: ${broker}. ${estiloBroker}`;

  // Estado que leen los callbacks del audio y de Gemini.
  const r = useRef({
    fase: "inactivo" as Fase,
    tarjeta: null as Tarjeta | null,
    dicho: "", // lo que el broker ha dicho desde que salió la tarjeta
    segmentos: 0, // segmentos de voz desde que salió la tarjeta
    lineas: [] as Linea[],
    volumen: { broker: null, cliente: null } as Volumenes,
    nivelSum: 0,
    nivelN: 0,
    ultimaVoz: 0,
    idLinea: 1,
    idTarjeta: 1,
    pedido: null as Pedido | null,
    timerEspeculativo: 0 as ReturnType<typeof setTimeout> | 0,
    session: null as Session | null,
    audio: null as { ctx: AudioContext; stream: MediaStream } | null,
    inicio: 0,
    deteniendo: false,
    etapaId: inicial.etapa,
    contexto: "",
    auto: true,
  });
  r.current.etapaId = etapaId;
  r.current.contexto = contexto;
  r.current.auto = autoTurnos;

  function segundoActual() {
    return r.current.inicio ? Math.round((Date.now() - r.current.inicio) / 1000) : 0;
  }

  function setFase(f: Fase) {
    r.current.fase = f;
    setFaseState(f);
  }

  function ponerTarjeta(t: Tarjeta | null) {
    r.current.tarjeta = t;
    setTarjeta(t);
  }

  useEffect(() => {
    if (fase === "inactivo" || fase === "terminada" || fase === "conectando") return;
    const t = setInterval(() => setSegundos(Math.round((Date.now() - r.current.inicio) / 1000)), 1000);
    return () => clearInterval(t);
  }, [fase]);

  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if (e.code !== "Space" || (e.target as HTMLElement)?.tagName === "TEXTAREA") return;
      if (r.current.fase === "tu_turno") {
        e.preventDefault();
        yaLoDije();
      }
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

  useEffect(() => () => void apagar(), []);

  // ---------- Turnos ----------

  function agregarLinea(quien: Quien, texto: string) {
    const l = { id: r.current.idLinea++, quien, texto, t: segundoActual() };
    r.current.lineas = [...r.current.lineas, l];
    setLineas(r.current.lineas);
  }

  function yaLoDije() {
    const t = r.current.tarjeta;
    if (t) setDichas((d) => [...d, t]);
    r.current.dicho = "";
    r.current.segmentos = 0;
    setFase("escuchando");
  }

  function cambiarQuien(id: number) {
    r.current.lineas = r.current.lineas.map((l) =>
      l.id === id ? { ...l, quien: l.quien === "cliente" ? "broker" : "cliente" } : l,
    );
    setLineas(r.current.lineas);
  }

  function alTextoFinal(texto: string) {
    const s = r.current;
    const nivelSeg = s.nivelN ? s.nivelSum / s.nivelN : 0;
    s.nivelSum = 0;
    s.nivelN = 0;
    setProvisional(null);
    clearTimeout(s.timerEspeculativo);

    let quien: Quien;
    const porVolumen = quienPorVolumen(s.volumen, nivelSeg);
    if (s.fase === "tu_turno" && s.tarjeta) {
      // Si es lo primero que se oye tras la tarjeta, no se parece al guion y
      // suena como el altavoz: el cliente siguió hablando.
      const pareceCliente = s.segmentos === 0 && cobertura(s.tarjeta.guion, texto) < 0.15 && porVolumen === "cliente";
      quien = pareceCliente ? "cliente" : "broker";
    } else {
      quien = porVolumen === "broker" ? "broker" : "cliente";
    }
    agregarLinea(quien, texto);

    if (quien === "broker") {
      if (s.fase === "tu_turno" && s.tarjeta) {
        s.dicho = `${s.dicho} ${texto}`;
        s.segmentos++;
        if (s.auto && guionTerminado(s.tarjeta.guion, s.dicho)) {
          s.volumen = actualizarVolumen(s.volumen, "broker", nivelSeg);
          yaLoDije();
        }
      }
      return;
    }

    if (s.fase === "escuchando") s.volumen = actualizarVolumen(s.volumen, "cliente", nivelSeg);
    if (esRelleno(texto) && s.fase !== "tu_turno") return;

    // Si ya hay una tarjeta adelantada con este mismo texto, se muestra ya.
    const p = s.pedido;
    if (p && !p.visible && mismoTexto(p.base, texto)) {
      p.visible = true;
      p.tVisible = performance.now();
      setFase("pensando");
      mostrarPedido(p);
      return;
    }
    lanzarPedido(s.lineas, texto, true);
  }

  /** Mientras el cliente habla, adelanta la tarjeta con lo que ya se oyó. */
  function adelantar(textoProvisional: string) {
    const s = r.current;
    clearTimeout(s.timerEspeculativo);
    if (s.fase !== "escuchando" || palabras(textoProvisional).length < 3 || esRelleno(textoProvisional)) return;
    s.timerEspeculativo = setTimeout(() => {
      if (r.current.fase !== "escuchando") return;
      const p = r.current.pedido;
      if (p && mismoTexto(p.base, textoProvisional)) return;
      const linea: Linea = { id: -1, quien: "cliente", texto: textoProvisional, t: segundoActual() };
      lanzarPedido([...r.current.lineas, linea], textoProvisional, false);
    }, 300);
  }

  function lanzarPedido(historial: Linea[], base: string, visible: boolean) {
    const s = r.current;
    s.pedido?.ctrl.abort();
    const p: Pedido = {
      id: s.idTarjeta++,
      ctrl: new AbortController(),
      base,
      json: "",
      visible,
      mostrada: false,
      tVisible: performance.now(),
      ultimaVoz: s.ultimaVoz,
      terminado: false,
    };
    s.pedido = p;
    if (visible) setFase("pensando");
    void leerPedido(p, historial);
  }

  async function leerPedido(p: Pedido, historial: Linea[]) {
    const s = r.current;
    try {
      const resp = await fetch("/api/tarjeta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: p.ctrl.signal,
        body: JSON.stringify({
          contexto: s.contexto,
          etapa: s.etapaId,
          broker,
          historial: historial.map(({ quien, texto }) => ({ quien, texto })),
        }),
      });
      if (!resp.ok || !resp.body) throw new Error(`Error ${resp.status} al pedir la tarjeta`);
      const lector = resp.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { value, done } = await lector.read();
        if (done) break;
        p.json += dec.decode(value, { stream: true });
        mostrarPedido(p);
      }
      if (p.json.includes("[[error:")) throw new Error(p.json.split("[[error:")[1].replace("]]", ""));
      p.terminado = true;
      mostrarPedido(p);
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      if (!p.visible) return; // una adelantada que falla no importa
      setError(String((e as Error).message));
      if (r.current.fase === "pensando") setFase("escuchando");
    }
  }

  function mostrarPedido(p: Pedido) {
    const s = r.current;
    if (!p.visible || s.pedido !== p) return;
    const titulo = campoParcial(p.json, "titulo");
    if (!titulo) return;
    const ahora = performance.now();
    const previa = s.tarjeta?.id === p.id ? s.tarjeta : null;
    const t: Tarjeta = {
      id: p.id,
      titulo,
      guion: campoParcial(p.json, "guion") ?? "",
      puntos: listaParcial(p.json, "puntos"),
      paso: numeroParcial(p.json, "paso"),
      siguiente: campoParcial(p.json, "siguiente") ?? "",
      completa: p.terminado,
      msVoz: previa ? previa.msVoz : p.ultimaVoz ? Math.round(ahora - Math.max(p.ultimaVoz, s.ultimaVoz)) : null,
      msTexto: previa ? previa.msTexto : Math.round(ahora - p.tVisible),
      t: previa ? previa.t : segundoActual(),
    };
    if (!p.mostrada) {
      p.mostrada = true;
      s.dicho = "";
      s.segmentos = 0;
      setFase("tu_turno");
    }
    ponerTarjeta(t);
  }

  // ---------- Llamada entrante: quién llama y qué busca ----------

  useEffect(() => {
    if (!entrante || contactoActivo) return;
    const id = identificando.current;
    const delCliente = lineas.filter((l) => l.quien === "cliente").length;
    if (delCliente === 0 || delCliente === id.delCliente || id.enCurso || Date.now() - id.ultimo < 4000) return;
    id.delCliente = delCliente;
    id.enCurso = true;
    id.ultimo = Date.now();
    fetch("/api/identificar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lineas: lineas.map(({ quien, texto }) => ({ quien, texto })) }),
    })
      .then((resp) => (resp.ok ? (resp.json() as Promise<Deteccion>) : null))
      .then((d) => {
        if (!d) return;
        setDeteccion(d);
        setCliente((c) => ({
          ...c,
          nombre: d.nombre || c.nombre,
          telefono: d.telefono || c.telefono,
          origen: "Llamada entrante",
          busca: d.busca || d.propiedad || c.busca,
          presupuesto: d.presupuesto || c.presupuesto,
          pago: d.pago || c.pago,
        }));
        // La etapa se pone sola una vez; después manda el broker.
        if (!id.etapaPuesta && d.etapa) {
          id.etapaPuesta = true;
          setEtapaId(d.etapa);
        }
      })
      .catch(() => {})
      .finally(() => {
        id.enCurso = false;
      });
  }, [lineas, entrante, contactoActivo]);

  /** Crea la ficha del cliente nuevo con lo que se supo en la llamada. */
  async function crearFicha(d: Deteccion) {
    const fecha = new Date().toLocaleDateString("es-PA", { day: "numeric", month: "short" });
    const c = await crearContacto({
      nombre: d.nombre,
      telefono: d.telefono,
      origen: "Llamada entrante",
      etapa: r.current.etapaId,
      busca: d.busca || d.propiedad,
      presupuesto: d.presupuesto,
      pago: d.pago,
      notas: d.propiedad ? [{ fecha, texto: `Llamó por: ${d.propiedad}` }] : [],
    });
    setContactoActivo(c);
    return c;
  }

  /** Usa la ficha que ya existe (el cliente estaba en la base de datos). */
  async function usarFicha(id: string) {
    const c = await leerContacto(id);
    setContactoActivo(c);
    setCliente((actual) => ({ ...aCliente(c), busca: actual.busca !== CLIENTE.busca ? actual.busca : c.busca }));
    return c;
  }

  async function confirmarFicha() {
    if (!deteccion) return;
    setGuardandoFicha(true);
    try {
      if (deteccion.coincideId) await usarFicha(deteccion.coincideId);
      else if (deteccion.nombre) await crearFicha(deteccion);
    } catch (e) {
      setError(`No se pudo guardar la ficha: ${(e as Error).message}`);
    } finally {
      setGuardandoFicha(false);
    }
  }

  // ---------- Audio y Gemini ----------

  function alMensaje(m: LiveServerMessage) {
    const s = r.current;
    const sc = m.serverContent;
    const vad = tipoVad(m);
    if (vad === "inicio") {
      s.nivelSum = 0;
      s.nivelN = 0;
    }
    if (sc?.interimInputTranscription?.text) {
      const quien: Quien = s.fase === "tu_turno" ? "broker" : "cliente";
      const texto = sc.interimInputTranscription.text.trim();
      setProvisional({ quien, texto });
      if (quien === "cliente") adelantar(texto);
    }
    if (sc?.inputTranscription?.text) {
      const texto = sc.inputTranscription.text.trim();
      if (texto) alTextoFinal(texto);
    }
  }

  async function conectar() {
    const resp = await fetch("/api/live-token", { method: "POST" });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || `Error ${resp.status}`);
    const ai = new GoogleGenAI({ apiKey: data.token, httpOptions: { apiVersion: "v1beta" } });
    r.current.session = await ai.live.connect({
      model: data.model,
      config: data.config,
      callbacks: {
        onmessage: alMensaje,
        onerror: (e) => setError(String((e as ErrorEvent).message || "Error de conexión")),
        onclose: (e) => {
          if (r.current.deteniendo || !r.current.session) return;
          setError(`Se cortó la escucha (${e.code}). Reconectando…`);
          r.current.session = null;
          conectar().catch((err) => setError(String(err.message)));
        },
      },
    });
  }

  async function empezar() {
    const s = r.current;
    setError("");
    setLineas([]);
    s.lineas = [];
    setDichas([]);
    setResumen(null);
    setSegundos(0);
    s.volumen = { broker: null, cliente: null };
    s.deteniendo = false;
    setFase("conectando");
    try {
      // El audio se pide primero: el navegador solo deja compartir la pantalla
      // justo después del clic.
      const stream = await capturarAudio(fuenteAudio);
      await conectar();
      const ctx = new AudioContext({ sampleRate: 16000 });
      await ctx.audioWorklet.addModule("/pcm-worklet.js");
      const nodo = new AudioWorkletNode(ctx, "pcm-capture");
      const mudo = ctx.createGain();
      mudo.gain.value = 0;
      // Con audio de la computadora entran dos pistas (tu micrófono y la llamada)
      // y se mezclan en una sola para transcribir.
      for (const pista of stream.getAudioTracks()) ctx.createMediaStreamSource(new MediaStream([pista])).connect(nodo);
      nodo.connect(mudo).connect(ctx.destination);
      nodo.port.onmessage = (ev: MessageEvent<{ pcm: ArrayBuffer; level: number }>) => {
        const { pcm, level } = ev.data;
        setNivel(level);
        if (level > UMBRAL_VOZ) {
          s.ultimaVoz = performance.now();
          s.nivelSum += level;
          s.nivelN++;
        }
        s.session?.sendRealtimeInput({ audio: { data: aBase64(pcm), mimeType: "audio/pcm;rate=16000" } });
      };
      s.audio = { ctx, stream };
      s.inicio = Date.now();

      // Contestas tú: la primera tarjeta es el saludo de la etapa, sin esperar.
      const saludo = etapaPorId(s.etapaId).pasos[0];
      ponerTarjeta({
        id: s.idTarjeta++,
        titulo: saludo.titulo,
        guion: rellenar(saludo.guion, broker),
        puntos: [],
        paso: 1,
        siguiente: etapaPorId(s.etapaId).pasos[1]?.titulo ?? "",
        completa: true,
        msVoz: null,
        msTexto: null,
        t: 0,
      });
      s.dicho = "";
      s.segmentos = 0;
      setFase("tu_turno");
    } catch (e) {
      setError(String((e as Error).message));
      await apagar();
      setFase("inactivo");
    }
  }

  async function apagar() {
    const s = r.current;
    s.deteniendo = true;
    s.pedido?.ctrl.abort();
    s.pedido = null;
    clearTimeout(s.timerEspeculativo);
    const ses = s.session;
    s.session = null;
    try {
      ses?.close();
    } catch {}
    if (s.audio) {
      s.audio.stream.getTracks().forEach((t) => t.stop());
      await s.audio.ctx.close().catch(() => {});
      s.audio = null;
    }
    setNivel(0);
    setProvisional(null);
  }

  async function colgar() {
    await apagar();
    setFase("terminada");
    const historial = r.current.lineas.map(({ quien, texto }) => ({ quien, texto }));
    if (!historial.length) return;

    // Llamada entrante sin ficha confirmada: se usa la que coincide o se crea una nueva.
    let ficha = contactoActivo;
    if (entrante && !ficha && deteccion) {
      ficha = await (deteccion.coincideId ? usarFicha(deteccion.coincideId) : deteccion.nombre ? crearFicha(deteccion) : Promise.resolve(null)).catch(() => null);
    }

    // Se guarda para Estudio (sin audio), y se completa cuando llega el resumen.
    const tarjetas = [...dichas, ...(tarjeta && !dichas.some((d) => d.id === tarjeta.id) ? [tarjeta] : [])];
    const idGuardada = prueba ? Promise.resolve(null) : guardarLlamada({
      fecha: new Date().toISOString(),
      duracion: segundoActual(),
      cliente: cliente.nombre,
      propiedad: PROPIEDAD.titulo,
      etapa: r.current.etapaId,
      lineas: r.current.lineas.map(({ quien, texto, t }) => ({ quien, texto, t })),
      tarjetas: tarjetas.map(({ titulo, guion, t, msVoz }) => ({ titulo, guion, t, msVoz })),
      resumen: null,
      contacto_id: ficha?.id ?? null,
    }).catch((e: Error) => {
      setError(`No se pudo guardar la llamada: ${e.message}`);
      return null as string | null;
    });
    setCargandoResumen(true);
    try {
      const resp = await fetch("/api/resumen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contexto: r.current.contexto, etapa: r.current.etapaId, historial }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || `Error ${resp.status}`);
      setResumen(data);
      const id = await idGuardada;
      if (id) await ponerResumen(id, data).catch((e: Error) => setError(`No se guardó el resumen: ${e.message}`));
      // La ficha del cliente y sus tareas se actualizan solas (no en la práctica).
      if (ficha) {
        const r2 = data as Resumen;
        const fichaId = ficha.id;
        await Promise.all([
          actualizarContacto(fichaId, {
            busca: r2.datosCliente.busca,
            presupuesto: r2.datosCliente.presupuesto,
            pago: r2.datosCliente.pago,
            etapa: r2.siguienteEtapa,
            notas: [{ fecha: new Date().toLocaleDateString("es-PA", { day: "numeric", month: "short" }), texto: r2.resumen }, ...ficha.notas].slice(0, 20),
          }),
          crearTareas(r2.tareas.map((t) => ({ tarea: t.tarea, cuando: t.cuando, contacto_id: fichaId, llamada_id: id }))),
        ]).catch((e: Error) => setError(`No se actualizó la ficha del cliente: ${e.message}`));
      }
      setCliente((c) => ({
        ...c,
        busca: data.datosCliente.busca,
        presupuesto: data.datosCliente.presupuesto,
        pago: data.datosCliente.pago,
        notas: [{ fecha: "Hoy", texto: data.resumen }, ...c.notas],
      }));
    } catch (e) {
      setError(String((e as Error).message));
    } finally {
      setCargandoResumen(false);
    }
  }

  // La llamada de prueba se cierra sola a los 5 minutos.
  const colgarRef = useRef(colgar);
  useEffect(() => {
    colgarRef.current = colgar;
  });
  useEffect(() => {
    if (prueba && segundos >= SEGUNDOS_PRUEBA && fase !== "terminada" && fase !== "inactivo") void colgarRef.current();
  }, [prueba, segundos, fase]);

  // ---------- Vista ----------

  const activa = fase === "escuchando" || fase === "pensando" || fase === "tu_turno";
  const latVoz = [...dichas, ...(tarjeta ? [tarjeta] : [])]
    .map((t) => t.msVoz)
    .filter((x): x is number => x !== null);
  const medVoz = mediana(latVoz);
  const pasosHechos = new Set(dichas.map((d) => d.paso).filter((p): p is number => p !== null));
  const pasoAhora = tarjeta?.paso ?? null;

  return (
    <main className="min-h-dvh bg-fondo p-3 text-zinc-900 lg:h-dvh lg:overflow-hidden">
      <div className="flex h-full flex-col gap-3 lg:flex-row">
        {prueba ? (
          <nav className="flex shrink-0 items-center gap-3 rounded-3xl bg-white px-4 py-2 lg:w-16 lg:flex-col lg:px-0 lg:py-4">
            <Link href="/" aria-label="CC, inicio"><Logo tamano={36} /></Link>
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium lg:hidden">Llamada de prueba · 5 min</span>
            <Link href="/beta" className="anim-toque ml-auto rounded-full bg-black px-4 py-2 text-xs font-semibold text-white lg:hidden">Solicitar acceso</Link>
          </nav>
        ) : (
          <BarraNavegacion activa="llamada" />
        )}

        {/* ------- Contenido ------- */}
        <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)_340px] lg:grid-rows-[minmax(0,1.1fr)_minmax(0,1fr)]">
          {/* Panel grande: título + guion */}
          <section
            className={`relative order-1 flex min-h-[240px] flex-col rounded-3xl p-5 anim-turno sm:p-6 lg:order-none lg:col-span-3 ${
              fase === "tu_turno" ? "bg-black text-white" : "bg-white"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Pastilla oscuro={fase === "tu_turno"}>
                <span className={`h-2 w-2 rounded-full ${fase === "tu_turno" ? "bg-white" : activa ? "animate-pulse bg-black" : "bg-zinc-300"}`} />
                {ETIQUETA_FASE[fase]}
              </Pastilla>
              <div className="ml-auto flex flex-wrap gap-2">
                <Pastilla oscuro={fase === "tu_turno"}>{etapa.nombre}</Pastilla>
                <Pastilla oscuro={fase === "tu_turno"}>
                  {Math.floor(segundos / 60)}:{String(segundos % 60).padStart(2, "0")}
                  {prueba && " / 5:00"}
                </Pastilla>
                <Pastilla oscuro={fase === "tu_turno"}>
                  {medVoz === null ? "— s" : `${(medVoz / 1000).toFixed(2)} s`}
                </Pastilla>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-center py-6">
              {tarjeta ? (
                <>
                  <h1 key={`t${tarjeta.id}`} className="anim-tarjeta text-4xl font-semibold leading-tight tracking-tight">{tarjeta.titulo}</h1>
                  <p key={`g${tarjeta.id}`} className={`anim-tarjeta-guion mt-4 max-w-4xl text-2xl leading-relaxed ${fase === "tu_turno" ? "text-zinc-300" : "text-zinc-500"}`}>
                    {tarjeta.guion}
                    {!tarjeta.completa && <span className="animate-pulse">▍</span>}
                  </p>
                  {tarjeta.puntos.length > 0 && (
                    <ul className="mt-5 flex max-w-4xl flex-wrap gap-2">
                      {tarjeta.puntos.map((pt, i) => (
                        <li key={`${tarjeta.id}-${i}`} className={`anim-linea flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm ${fase === "tu_turno" ? "bg-white/10 text-white" : "bg-zinc-100 text-zinc-700"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${fase === "tu_turno" ? "bg-white" : "bg-black"}`} />
                          {pt}
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <>
                  <h1 className="text-4xl font-semibold tracking-tight text-zinc-300">Listo para la llamada</h1>
                  <p className="mt-4 text-xl text-zinc-400">Al contestar, toca «Empezar llamada». La primera tarjeta es tu saludo.</p>
                  {!contacto && !prueba && !entrante && (
                    <Link href="/llamada?entrante=1" className="mt-4 inline-block text-sm text-zinc-500 underline">
                      ¿Te está llamando alguien? Usa «Me están llamando» y CC averigua quién es.
                    </Link>
                  )}
                  {entrante && <p className="mt-3 text-sm text-zinc-500">Llamada entrante: CC averigua quién llama, qué busca y si ya es tu cliente.</p>}
                </>
              )}
              {fase === "pensando" && <p className="mt-4 text-sm text-zinc-500">El cliente habló. Preparando tu respuesta…</p>}
            </div>

            <div className="flex items-center gap-3 text-xs">
              {fase === "tu_turno" ? (
                <button onClick={yaLoDije} className="anim-toque rounded-full bg-white px-4 py-2 font-medium text-black">
                  Ya lo dije · espacio
                </button>
              ) : (
                <span className="rounded-full bg-zinc-100 px-4 py-2 text-zinc-400">Ya lo dije · espacio</span>
              )}
              {tarjeta?.msVoz != null && (
                <span className={fase === "tu_turno" ? "text-zinc-400" : "text-zinc-500"}>
                  {(tarjeta.msVoz / 1000).toFixed(2)} s desde que paró la voz
                </span>
              )}
              <div className="ml-auto flex w-40 gap-1">
                {etapa.pasos.map((p, i) => (
                  <div
                    key={p.titulo}
                    title={p.titulo}
                    className={`h-1 flex-1 rounded-full ${
                      pasoAhora === i + 1 && activa
                        ? fase === "tu_turno" ? "bg-white" : "bg-black"
                        : pasosHechos.has(i + 1)
                          ? "bg-zinc-400"
                          : fase === "tu_turno" ? "bg-zinc-700" : "bg-zinc-200"
                    }`}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Derecha, alto completo: transcripción arriba, tareas abajo */}
          <aside className="order-4 flex min-h-0 flex-col gap-3 lg:order-none lg:row-span-2">
            <section className="flex min-h-[180px] flex-[4] flex-col rounded-3xl bg-white p-5 lg:min-h-0">
              <Encabezado titulo="Transcripción" extra={<span className="text-xs text-zinc-400">{lineas.length} líneas</span>} />
              <div className="mt-3 min-h-0 flex-1 space-y-3 overflow-auto pr-1 text-sm" ref={(el) => { if (el) el.scrollTop = el.scrollHeight; }}>
                {lineas.length === 0 && !provisional && <p className="text-zinc-400">Aquí aparece lo que se dice, separado entre tú y el cliente.</p>}
                {lineas.map((l) => (
                  <div key={l.id} className="anim-linea group flex gap-3">
                    <Avatar quien={l.quien} />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium">
                        {l.quien === "broker" ? "Tú" : cliente.nombre}
                        <button onClick={() => cambiarQuien(l.id)} className="ml-2 hidden font-normal text-zinc-400 underline group-hover:inline" title="Cambiar quién lo dijo">
                          cambiar
                        </button>
                      </p>
                      <p className="text-zinc-600">{l.texto}</p>
                    </div>
                  </div>
                ))}
                {provisional && (
                  <div className="flex items-center gap-3 rounded-full bg-zinc-100 py-1.5 pl-1.5 pr-4">
                    <Avatar quien={provisional.quien} />
                    <p className="min-w-0 flex-1 truncate italic text-zinc-500">{provisional.texto}</p>
                  </div>
                )}
              </div>
            </section>

            <section className="flex min-h-[160px] flex-[5] flex-col rounded-3xl bg-white p-5 lg:min-h-0">
              <Encabezado
                titulo="Resumen y tareas"
                extra={
                  fase === "terminada" && lineas.length > 0 ? (
                    <button
                      onClick={() =>
                        descargarMarkdown({
                          fecha: new Date(Date.now() - segundos * 1000).toISOString(),
                          duracion: segundos,
                          cliente: cliente.nombre,
                          propiedad: PROPIEDAD.titulo,
                          etapa: etapaId,
                          lineas,
                          resumen,
                        })
                      }
                      className="anim-toque rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium hover:bg-zinc-50"
                    >
                      Descargar .md
                    </button>
                  ) : undefined
                }
              />
              <div className="mt-3 min-h-0 flex-1 overflow-auto pr-1 text-sm">
                {cargandoResumen && <p className="text-zinc-500">Preparando el resumen y las tareas…</p>}
                {!resumen && !cargandoResumen && <p className="text-zinc-400">Aquí aparecen el resumen y las tareas de la llamada.</p>}
                {resumen && (
                  <div className="space-y-4">
                    <p className="text-zinc-600">{resumen.resumen}</p>
                    <ul className="space-y-2">
                      {resumen.tareas.map((t, i) => (
                        <li key={i} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }} className="anim-linea flex items-start gap-3 rounded-2xl border border-zinc-200 p-3">
                          <input type="checkbox" className="mt-0.5 accent-black" />
                          <span className="flex-1">{t.tarea}</span>
                          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500">{t.cuando}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="rounded-2xl bg-zinc-50 p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Nota de la llamada</p>
                        <p className="text-2xl font-semibold">{resumen.coach.nota}<span className="text-sm text-zinc-400">/10</span></p>
                      </div>
                      <ul className="mt-2 space-y-1.5">
                        {resumen.coach.bien.map((b, i) => <li key={`b${i}`} className="flex gap-2"><span>＋</span>{b}</li>)}
                        {resumen.coach.corregir.map((c, i) => <li key={`c${i}`} className="flex gap-2 text-zinc-600"><span>→</span>{c}</li>)}
                      </ul>
                    </div>
                    <p className="text-xs text-zinc-500">
                      Siguiente etapa: <b className="text-zinc-900">{etapaPorId(resumen.siguienteEtapa).nombre}</b>
                    </p>
                  </div>
                )}
              </div>
            </section>
          </aside>

          {/* Abajo 1: contexto (cliente / propiedad) */}
          <section className="order-3 flex flex-col rounded-3xl bg-white p-5 lg:order-none lg:min-h-0">
            <div className="flex items-center gap-1 rounded-full bg-zinc-100 p-1 text-sm">
              {(["cliente", "propiedad"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPestana(p)}
                  className={`flex-1 rounded-full px-3 py-1.5 font-medium capitalize ${pestana === p ? "bg-black text-white" : "text-zinc-500"}`}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="mt-4 min-h-0 flex-1 overflow-auto pr-1 text-sm">
              {pestana === "cliente" ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 font-semibold">{cliente.nombre[0]}</div>
                    <div>
                      <p className="font-semibold">{cliente.nombre}</p>
                      <p className="text-xs text-zinc-500">{cliente.telefono} · {cliente.origen}</p>
                      {!contactoActivo && <p className="mt-1 inline-block rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-500">{prueba ? "Prueba · no se guarda" : entrante ? "Llamada entrante" : "Práctica"}</p>}
                    </div>
                  </div>
                  {entrante && (
                    <div className="anim-linea rounded-2xl bg-zinc-50 p-3">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Quién llama</p>
                      {!deteccion ? (
                        <p className="mt-1 text-zinc-500">{lineas.some((l) => l.quien === "cliente") ? "Identificando la llamada…" : "Cuando el cliente hable, CC averigua quién es, qué busca y si ya es tu cliente."}</p>
                      ) : (
                        <>
                          <p className="mt-1 font-medium">{deteccion.tipo}</p>
                          {deteccion.propiedad && <p className="mt-0.5 text-xs text-zinc-500">Llama por: {deteccion.propiedad}</p>}
                          {contactoActivo ? (
                            <p className="mt-2 text-xs text-zinc-600">✓ Se guarda en la ficha de {contactoActivo.nombre}.</p>
                          ) : deteccion.coincideId ? (
                            <button disabled={guardandoFicha} onClick={() => void confirmarFicha()} className="anim-toque mt-2 w-full rounded-xl bg-black py-2 text-xs font-semibold text-white disabled:opacity-40">
                              Ya es tu cliente: usar la ficha de {deteccion.coincideNombre}
                            </button>
                          ) : deteccion.nombre ? (
                            <button disabled={guardandoFicha} onClick={() => void confirmarFicha()} className="anim-toque mt-2 w-full rounded-xl bg-black py-2 text-xs font-semibold text-white disabled:opacity-40">
                              Cliente nuevo: crear la ficha de {deteccion.nombre}
                            </button>
                          ) : (
                            <p className="mt-2 text-xs text-zinc-400">Aún no dijo su nombre.</p>
                          )}
                        </>
                      )}
                    </div>
                  )}
                  <label className="block text-xs text-zinc-500">
                    Etapa del embudo
                    <select
                      value={etapaId}
                      onChange={(e) => setEtapaId(e.target.value)}
                      disabled={activa}
                      className="mt-1 block w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900"
                    >
                      {EMBUDO.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
                    </select>
                  </label>
                  <Dato etiqueta="Busca" valor={cliente.busca} />
                  <Dato etiqueta="Presupuesto" valor={cliente.presupuesto} />
                  <Dato etiqueta="Pago" valor={cliente.pago} />
                  <div>
                    <p className="text-xs text-zinc-500">Contexto reciente</p>
                    <ul className="mt-1 space-y-1.5">
                      {cliente.notas.map((n, i) => <li key={i}><span className="text-zinc-400">{n.fecha} · </span>{n.texto}</li>)}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-black p-4 text-white">
                    <p className="text-xs text-zinc-400">{PROPIEDAD.operacion} · {PROPIEDAD.codigo}</p>
                    <p className="text-2xl font-semibold">{usd(PROPIEDAD.precio)}</p>
                    <p className="mt-1 text-sm">{PROPIEDAD.titulo}</p>
                    <p className="text-xs text-zinc-400">{PROPIEDAD.zona}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs text-zinc-500">
                    <Cifra n={PROPIEDAD.m2} t="m²" />
                    <Cifra n={PROPIEDAD.recamaras} t="recámaras" />
                    <Cifra n="1½" t="baños" />
                    <Cifra n={PROPIEDAD.estacionamientos} t="estac." />
                    <Cifra n={PROPIEDAD.piso.split(" ")[0]} t="piso" />
                    <Cifra n={usd(PROPIEDAD.mantenimiento)} t="mant./mes" />
                  </div>
                  <Lista titulo="Características" items={PROPIEDAD.caracteristicas} />
                  <div>
                    <p className="text-xs text-zinc-500">Amenidades</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {PROPIEDAD.amenidades.map((a) => <span key={a} className="rounded-full border border-zinc-200 px-2 py-0.5 text-xs">{a}</span>)}
                    </div>
                  </div>
                  <Lista titulo="Condiciones" items={PROPIEDAD.condiciones} />
                  <Lista titulo="No lo sabemos · ofrecer confirmarlo" items={PROPIEDAD.noSabemos} tenue />
                </div>
              )}
            </div>
          </section>

          {/* Abajo 2: tech */}
          <section className="order-2 flex flex-col rounded-3xl bg-white p-5 lg:order-none lg:min-h-0 lg:overflow-auto">
            <Encabezado titulo="Tech" />
            <div className="mt-4 space-y-4 text-sm">
              <div>
                <div className="flex justify-between text-xs text-zinc-500">
                  <span>Micrófono</span>
                  <span>{nivel > UMBRAL_VOZ ? "oye voz" : activa ? "silencio" : "apagado"}</span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-zinc-100">
                  <div className="h-1.5 origin-left rounded-full bg-black transition-transform duration-100 ease-linear" style={{ transform: `scaleX(${Math.min(1, nivel * 4)})` }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Cifra n={medVoz === null ? "—" : `${(medVoz / 1000).toFixed(2)}s`} t="mediana" />
                <Cifra n={dichas.length + (tarjeta && tarjeta.msTexto !== null ? 1 : 0)} t="respuestas" />
              </div>
            </div>
            <div className="mt-auto space-y-3 pt-4">
              <div className="rounded-2xl bg-zinc-50 p-3 text-sm">
                <p className="text-xs text-zinc-500">Cómo escucha CC · {fuenteAudio === "altavoz" ? "celular en altavoz" : "con audífonos, compartes el audio"}</p>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {([
                    ["altavoz", "Altavoz"],
                    ["computadora", "En la compu"],
                  ] as const).map(([id, texto]) => (
                    <button
                      key={id}
                      disabled={activa}
                      onClick={() => setFuenteAudio(id)}
                      title={id === "altavoz" ? "El celular en altavoz, cerca de la compu." : "WhatsApp en la compu, Meet, Zoom o Enlace Móvil. Puedes usar audífonos."}
                      className={`rounded-xl px-2 py-1.5 text-xs font-medium transition-colors duration-150 disabled:opacity-50 ${fuenteAudio === id ? "bg-black text-white" : "bg-white text-zinc-600"}`}
                    >
                      {texto}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center justify-between rounded-2xl bg-zinc-50 px-3 py-2.5 text-sm">
                <span>
                  Turnos automáticos
                  <span className="block text-xs text-zinc-400">Detecta cuándo terminaste el guion</span>
                </span>
                <button
                  role="switch"
                  aria-checked={autoTurnos}
                  onClick={() => setAutoTurnos((v) => !v)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-150 ${autoTurnos ? "bg-black" : "bg-zinc-300"}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 left-0.5 rounded-full bg-white transition-transform duration-150 ease-[var(--ease-enter)] ${autoTurnos ? "translate-x-5" : ""}`} />
                </button>
              </label>
              {prueba && fase === "terminada" ? (
                <div className="anim-tarjeta rounded-2xl bg-black p-4 text-white">
                  <p className="font-serif text-2xl">Así se siente vender con CC</p>
                  <p className="mt-1 text-xs text-zinc-400">Solicita tu acceso a la beta para guardar tus clientes, tus llamadas y tus tareas. Es gratis mientras dure la beta.</p>
                  <Link href="/beta" className="anim-toque mt-3 block rounded-xl bg-white py-2.5 text-center text-sm font-semibold text-black">
                    Solicitar acceso
                  </Link>
                </div>
              ) : activa ? (
                <button onClick={() => void colgar()} className="anim-toque w-full rounded-2xl bg-black py-3 font-semibold text-white">
                  Colgar
                </button>
              ) : (
                <button
                  onClick={() => void empezar()}
                  disabled={fase === "conectando"}
                  className="anim-toque w-full rounded-2xl bg-black py-3 font-semibold text-white disabled:opacity-40"
                >
                  {fase === "conectando" ? "Conectando…" : fase === "terminada" ? "Nueva llamada" : "Empezar llamada"}
                </button>
              )}
              {error && <p className="rounded-2xl border border-zinc-300 bg-zinc-50 p-2 text-xs text-zinc-700">⚠ {error}</p>}
              {prueba && error.startsWith("Ya usaste") && (
                <Link href="/beta" className="anim-toque block rounded-2xl bg-black py-3 text-center text-sm font-semibold text-white">
                  Solicitar acceso
                </Link>
              )}
            </div>
          </section>

          {/* Abajo 3: guion de la llamada */}
          <section className="order-5 flex flex-col rounded-3xl bg-white p-5 lg:order-none lg:min-h-0">
            <Encabezado titulo="Guion de la llamada" extra={<span className="text-xs text-zinc-400">{etapa.nombre}</span>} />
            <ol className="mt-3 min-h-0 flex-1 space-y-1 overflow-auto pr-1">
              {etapa.pasos.map((p, i) => {
                const n = i + 1;
                const ahora = pasoAhora === n && activa;
                const hecho = pasosHechos.has(n) && !ahora;
                return (
                  <li key={p.titulo} className={`flex items-center gap-3 rounded-full px-2 py-1.5 text-sm ${ahora ? "bg-black text-white" : hecho ? "text-zinc-400" : "text-zinc-700"}`}>
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${ahora ? "bg-white text-black" : hecho ? "bg-zinc-100" : "border border-zinc-300"}`}>
                      {hecho ? "✓" : n}
                    </span>
                    <span className={`truncate ${hecho ? "line-through" : ""}`}>{p.titulo}</span>
                    {ahora && <span className="ml-auto pr-2 text-[10px] uppercase tracking-wide">ahora</span>}
                  </li>
                );
              })}
            </ol>
            <div className="mt-3 border-t border-zinc-100 pt-3 text-xs text-zinc-500">
              <span className="font-medium text-zinc-900">Lo que viene: </span>
              {tarjeta?.siguiente && activa ? tarjeta.siguiente : "—"}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

// ---------- Piezas de la vista ----------

function Pastilla({ children, oscuro }: { children: React.ReactNode; oscuro?: boolean }) {
  return (
    <span className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${oscuro ? "bg-zinc-800 text-zinc-100" : "bg-zinc-100 text-zinc-600"}`}>
      {children}
    </span>
  );
}

function Encabezado({ titulo, extra }: { titulo: string; extra?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium">{titulo}</span>
      {extra}
    </div>
  );
}

function Avatar({ quien }: { quien: Quien }) {
  return (
    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${quien === "broker" ? "bg-black text-white" : "bg-zinc-200 text-zinc-700"}`}>
      {quien === "broker" ? "Tú" : "C"}
    </span>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-zinc-100 pb-2">
      <span className="text-zinc-500">{etiqueta}</span>
      <span className="text-right">{valor}</span>
    </div>
  );
}

function Cifra({ n, t }: { n: React.ReactNode; t: string }) {
  return (
    <div className="rounded-2xl bg-zinc-50 p-2.5 text-center">
      <p className="text-base font-semibold text-zinc-900">{n}</p>
      <p className="text-xs text-zinc-500">{t}</p>
    </div>
  );
}

function Lista({ titulo, items, tenue }: { titulo: string; items: string[]; tenue?: boolean }) {
  return (
    <div>
      <p className="text-xs text-zinc-500">{titulo}</p>
      <ul className={`mt-1 space-y-1 ${tenue ? "text-zinc-500" : ""}`}>
        {items.map((c) => <li key={c} className="flex gap-2"><span className="text-zinc-300">—</span>{c}</li>)}
      </ul>
    </div>
  );
}

/**
 * Altavoz: el micrófono de la computadora oye el celular en altavoz.
 * Computadora: la llamada suena en la computadora (WhatsApp Web o de escritorio,
 * Meet, Zoom, o el celular conectado con Enlace Móvil / Phone Link). Se captura
 * el audio del sistema más tu micrófono, y puedes usar audífonos.
 */
async function capturarAudio(fuente: FuenteAudio): Promise<MediaStream> {
  if (fuente === "altavoz") {
    return navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: true },
    });
  }
  if (!navigator.mediaDevices.getDisplayMedia) throw new Error("Este navegador no puede escuchar el audio de la computadora. Usa Chrome o Edge.");
  const pantalla = await navigator.mediaDevices.getDisplayMedia({
    video: true,
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    // Chrome: ofrecer el audio de todo el sistema (Windows) y no la pestaña actual.
    ...({ systemAudio: "include", selfBrowserSurface: "exclude" } as object),
  });
  pantalla.getVideoTracks().forEach((t) => t.stop());
  const audioLlamada = pantalla.getAudioTracks();
  if (!audioLlamada.length) {
    throw new Error("No llegó el audio de la llamada. Al compartir, activa «Compartir también el audio del sistema» (o el de la pestaña de la llamada).");
  }
  const micro = await navigator.mediaDevices
    .getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
    .catch(() => {
      audioLlamada.forEach((t) => t.stop());
      throw new Error("Falta permiso para el micrófono.");
    });
  return new MediaStream([...micro.getAudioTracks(), ...audioLlamada]);
}
