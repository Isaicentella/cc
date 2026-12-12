import { redirect } from "next/navigation";

// La llamada de prueba sin cuenta está cerrada mientras CC es una beta privada.
// El código sigue en Llamada.tsx (prop `prueba`) por si se vuelve a abrir.
export default function Page() {
  redirect("/beta");
}
