// Datos de prueba. TODO ES FICTICIO (prueba con Lucas haciendo de cliente).
// Más adelante esto sale de Supabase.

export type Cliente = {
  nombre: string;
  telefono: string;
  origen: string;
  etapa: string;
  busca: string;
  presupuesto: string;
  pago: string;
  notas: { fecha: string; texto: string }[];
};

export type Propiedad = {
  codigo: string;
  titulo: string;
  zona: string;
  operacion: string;
  precio: number;
  m2: number;
  recamaras: number;
  banos: string;
  estacionamientos: number;
  piso: string;
  mantenimiento: number;
  anio: number;
  caracteristicas: string[];
  amenidades: string[];
  condiciones: string[];
  noSabemos: string[];
};

export const BROKER = "Isai, de IV Real Estate";

export const CLIENTE: Cliente = {
  nombre: "Lucas",
  telefono: "+507 6000-0000 (ficticio)",
  origen: "Anuncio del apartamento",
  etapa: "onboarding",
  busca: "Por descubrir",
  presupuesto: "Por descubrir",
  pago: "Por descubrir (contado o hipoteca)",
  notas: [
    { fecha: "Hoy", texto: "Vio el anuncio y llama por primera vez." },
  ],
};

export const PROPIEDAD: Propiedad = {
  codigo: "IV-0001",
  titulo: "PH Brisas del Parque (ficticio)",
  zona: "San Francisco, Ciudad de Panamá",
  operacion: "Venta",
  precio: 285000,
  m2: 135,
  recamaras: 3,
  banos: "1½ (1 completo + medio baño de visitas)",
  estacionamientos: 2,
  piso: "12 de 22",
  mantenimiento: 280,
  anio: 2016,
  caracteristicas: [
    "Vista a la ciudad y parcial al mar, con balcón",
    "Recámara principal con walk-in clóset y baño propio",
    "Cocina abierta con línea blanca nueva",
    "Lavadora y secadora",
    "Aires split en recámaras y sala; calentador de agua",
    "2 estacionamientos techados, uno junto al otro",
    "Depósito pequeño en el sótano",
    "Se vende sin muebles",
  ],
  amenidades: [
    "Piscina",
    "Gimnasio",
    "Salón de fiestas",
    "Área infantil",
    "Seguridad 24 horas y lobby con recepción",
    "2 ascensores",
    "Planta eléctrica para áreas comunes",
    "Acepta mascotas pequeñas",
  ],
  condiciones: [
    "Abierto a ofertas razonables (no decir un precio mínimo)",
    "Mantenimiento incluye agua, seguridad y áreas comunes",
    "A 5 minutos de Vía Porras y Calle 50; cerca del Parque Omar, supermercados y restaurantes",
    "Entrega inmediata, título de propiedad listo",
    "Contado o hipoteca; para separar: US$5,000 con promesa de compraventa",
    "Visitas de lunes a sábado, de 9 a.m. a 6 p.m.",
  ],
  noSabemos: [
    "Impuesto de inmueble",
    "Cuota exacta de hipoteca",
    "Si el dueño negocia los muebles",
  ],
};

export function contextoTexto(c: Cliente, p: Propiedad) {
  const usd = (n: number) => `US$${n.toLocaleString("en-US")}`;
  return `CLIENTE: ${c.nombre}. Origen: ${c.origen}. Busca: ${c.busca}. Presupuesto: ${c.presupuesto}. Pago: ${c.pago}.
Notas recientes: ${c.notas.map((n) => `${n.fecha}: ${n.texto}`).join(" | ")}

PROPIEDAD (${p.codigo}): ${p.titulo}, ${p.zona}. ${p.operacion}: ${usd(p.precio)}.
${p.m2} m², ${p.recamaras} recámaras, baños: ${p.banos}, ${p.estacionamientos} estacionamientos, piso ${p.piso}, edificio de ${p.anio}, mantenimiento ${usd(p.mantenimiento)}/mes.
Características: ${p.caracteristicas.join("; ")}.
Amenidades: ${p.amenidades.join("; ")}.
Condiciones: ${p.condiciones.join("; ")}.
NO sabemos (ofrecer confirmarlo hoy): ${p.noSabemos.join("; ")}.`;
}
