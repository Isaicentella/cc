import type { Metadata } from "next";
import Llamada from "./Llamada";

export const metadata: Metadata = { title: "Llamada · CC" };

export default function Page() {
  return <Llamada />;
}
