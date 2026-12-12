import type { Metadata } from "next";
import { Pronto } from "@/components/Pronto";

export const metadata: Metadata = { title: "Embudo · CC" };

export default function Page() {
  return (
    <Pronto
      activa="embudo"
      titulo="Embudo"
      texto="Aquí vas a ver a todos tus clientes ordenados por etapa, desde la primera llamada hasta el cierre."
      items={["Clientes por etapa", "Quién lleva más días sin avanzar", "Próximo paso de cada cliente", "Cuántos cierres llevas en el mes"]}
    />
  );
}
