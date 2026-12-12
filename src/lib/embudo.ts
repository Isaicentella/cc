// Embudo de ventas por defecto y sus guiones base. Más adelante cada broker
// podrá cambiar las etapas y los pasos según cómo trabaja.

export type Paso = { titulo: string; guion: string };
export type Etapa = { id: string; nombre: string; proposito: string; pasos: Paso[] };

export const EMBUDO: Etapa[] = [
  {
    id: "onboarding",
    nombre: "Onboarding",
    proposito: "Primer contacto: conocer al cliente, calificarlo y agendar la visita.",
    pasos: [
      { titulo: "Saludo", guion: "Aló, buenas, habla {broker}. ¿Con quién tengo el gusto?" },
      { titulo: "Descubrir qué busca", guion: "Cuénteme, ¿qué está buscando y para cuándo lo necesita?" },
      { titulo: "Vivir o invertir", guion: "¿Lo busca para vivir usted o como inversión?" },
      { titulo: "Calificar presupuesto", guion: "¿Qué presupuesto tiene en mente y cómo pensaba pagarlo: contado o hipoteca?" },
      { titulo: "Presentar la propiedad", guion: "Le cuento lo que más le va a servir de este apartamento." },
      { titulo: "Manejar objeciones", guion: "Entiendo. ¿Qué es lo que más le preocupa?" },
      { titulo: "Cerrar la visita", guion: "¿Le queda mejor verlo el {dia1} o el {dia2}?" },
    ],
  },
  {
    id: "visita",
    nombre: "Visita",
    proposito: "Confirmar la visita y preparar lo que el cliente quiere ver.",
    pasos: [
      { titulo: "Saludo", guion: "Aló, buenas, habla {broker}. ¿Cómo está?" },
      { titulo: "Confirmar día y hora", guion: "Le llamo para confirmar la visita. ¿Seguimos con el horario que quedamos?" },
      { titulo: "Quién viene", guion: "¿Viene solo o con alguien más que deba ver el apartamento?" },
      { titulo: "Qué quiere revisar", guion: "¿Hay algo que quiera revisar con calma ese día?" },
      { titulo: "Indicaciones", guion: "Le mando la ubicación por WhatsApp. Al llegar, pregunte por mí en el lobby." },
    ],
  },
  {
    id: "post-visita",
    nombre: "Post visita",
    proposito: "Saber qué le pareció y llevarlo a una oferta.",
    pasos: [
      { titulo: "Saludo", guion: "Aló, buenas, habla {broker}. ¿Cómo está?" },
      { titulo: "Qué le pareció", guion: "¿Qué le pareció el apartamento?" },
      { titulo: "Lo que más le gustó", guion: "¿Qué fue lo que más le gustó?" },
      { titulo: "Lo que le frena", guion: "¿Y qué le hace dudar?" },
      { titulo: "Proponer oferta", guion: "Si le gustó, el siguiente paso es presentar una oferta. ¿Con qué número se sentiría cómodo?" },
    ],
  },
  {
    id: "oferta",
    nombre: "Oferta",
    proposito: "Recibir o negociar la oferta.",
    pasos: [
      { titulo: "Saludo", guion: "Aló, buenas, habla {broker}." },
      { titulo: "Monto y forma de pago", guion: "Para presentar la oferta necesito el monto y si es contado o con hipoteca." },
      { titulo: "Condiciones", guion: "¿Hay alguna condición, como la fecha de entrega o los muebles?" },
      { titulo: "Próximo paso", guion: "Se la presento hoy al dueño y le llamo con su respuesta." },
    ],
  },
  {
    id: "contrato",
    nombre: "Contrato",
    proposito: "Pasar a la promesa de compraventa.",
    pasos: [
      { titulo: "Saludo", guion: "Aló, buenas, habla {broker}." },
      { titulo: "Documentos", guion: "Para preparar la promesa necesito copia de su cédula o pasaporte." },
      { titulo: "Depósito", guion: "Para separar se hace el depósito acordado. ¿Le explico cómo?" },
      { titulo: "Fecha", guion: "¿Qué día le queda bien para revisar la promesa?" },
    ],
  },
  {
    id: "firma",
    nombre: "Firma",
    proposito: "Coordinar la firma.",
    pasos: [
      { titulo: "Saludo", guion: "Aló, buenas, habla {broker}." },
      { titulo: "Día y lugar", guion: "Le llamo para coordinar la firma. ¿Le queda bien el {dia1}?" },
      { titulo: "Qué traer", guion: "Ese día traiga su documento de identidad original." },
    ],
  },
  {
    id: "entrega",
    nombre: "Entrega",
    proposito: "Entregar el apartamento y pedir referidos.",
    pasos: [
      { titulo: "Saludo", guion: "Aló, buenas, habla {broker}." },
      { titulo: "Coordinar entrega", guion: "Ya está todo listo para entregarle las llaves. ¿Qué día le queda bien?" },
      { titulo: "Pedir referidos", guion: "Me alegra mucho. ¿Conoce a alguien más que esté buscando?" },
    ],
  },
];

export function etapaPorId(id: string) {
  return EMBUDO.find((e) => e.id === id) ?? EMBUDO[0];
}
