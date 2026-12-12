import type { Metadata } from "next";
import Estudio from "./Estudio";

export const metadata: Metadata = { title: "Estudio · CC" };

export default function Page() {
  return <Estudio />;
}
