import { redirect } from "next/navigation";

// La portada lleva al inicio (sin sesión, el proxy manda a /entrar).
export default function Home() {
  redirect("/inicio");
}
