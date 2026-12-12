import { notFound } from "next/navigation";
import Inicio from "@/app/inicio/Inicio";
import Configuracion from "@/app/configuracion/Configuracion";
import Estudio from "@/app/estudio/Estudio";
import Llamada from "@/app/llamada/Llamada";
import Bienvenida from "@/app/bienvenida/Bienvenida";
import { Pronto } from "@/components/Pronto";
import { Solicitudes } from "@/app/solicitudes/Solicitudes";
import type { Perfil } from "@/lib/datos";

// SOLO EN DESARROLLO: muestra las pantallas con sesión sin iniciar sesión,
// para revisar el diseño. En producción esta ruta no existe (404).
const PERFIL: Perfil = { user_id: "vista", nombre: "Nombre", agencia: "Agencia", zona: "Zona", enfoque: "venta", estilo: "cercano", listo: true };

export const instant = false;

export default async function Page({ params }: { params: Promise<{ pantalla: string }> }) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { pantalla } = await params;
  switch (pantalla) {
    case "inicio": return <Inicio perfil={PERFIL} />;
    case "configuracion": return <Configuracion perfil={PERFIL} correo="correo@ejemplo.com" />;
    case "estudio": return <Estudio />;
    case "llamada": return <Llamada broker="Nombre" estiloBroker="" contacto={null} />;
    case "entrante": return <Llamada broker="Nombre" estiloBroker="" contacto={null} entrante />;
    case "bienvenida": return <Bienvenida correo="correo@ejemplo.com" />;
    case "solicitudes": return <Solicitudes iniciales={[
      { id: "1", creada: new Date().toISOString(), nombre: "Nombre", correo: "correo@ejemplo.com", telefono: "Número", agencia: "Agencia", llamadas: "10 a 30", mensaje: "Lo que la persona escribió.", estado: "pendiente" },
      { id: "2", creada: new Date().toISOString(), nombre: "Nombre", correo: "otro@ejemplo.com", telefono: null, agencia: null, llamadas: null, mensaje: null, estado: "aprobada" },
    ]} />;
    case "propiedades": return <Pronto activa="propiedades" titulo="Propiedades" texto="Aquí vas a guardar las propiedades que vendes o alquilas, para que CC tenga los datos a la mano durante la llamada." items={["Ficha de cada propiedad", "Precio, metros y recámaras", "Amenidades y condiciones", "Lo que falta confirmar con el dueño"]} />;
    default: notFound();
  }
}
