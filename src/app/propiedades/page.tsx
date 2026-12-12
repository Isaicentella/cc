import type { Metadata } from "next";
import { Pronto } from "@/components/Pronto";

export const metadata: Metadata = { title: "Propiedades · CC" };

export default function Page() {
  return (
    <Pronto
      activa="propiedades"
      titulo="Propiedades"
      texto="Aquí vas a guardar las propiedades que vendes o alquilas, para que CC tenga los datos a la mano durante la llamada."
      items={["Ficha de cada propiedad", "Precio, metros y recámaras", "Amenidades y condiciones", "Lo que falta confirmar con el dueño"]}
    />
  );
}
