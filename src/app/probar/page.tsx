import type { Metadata } from "next";
import Llamada from "../llamada/Llamada";

export const metadata: Metadata = {
  title: "Prueba una llamada · CC",
  description: "Prueba CC en una llamada de 5 minutos, sin crear cuenta.",
};

// Llamada de prueba sin cuenta: una por persona, 5 minutos. No guarda nada.
export default function Page() {
  return <Llamada prueba broker="su asesor" estiloBroker="" contacto={null} />;
}
