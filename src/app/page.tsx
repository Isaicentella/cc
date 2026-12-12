import { redirect } from "next/navigation";

// La portada lleva directo a la llamada (sin sesión, el proxy manda a /entrar).
export default function Home() {
  redirect("/llamada");
}
