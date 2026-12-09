import type { Metadata } from "next";
import { MisInsigniasView } from "@/components/mis-insignias/MisInsigniasView";

export const metadata: Metadata = {
  title: "Mis insignias | Talented",
  description:
    "Consulta el resultado y la visibilidad de tu insignia de dominio.",
};

export default function MisInsigniasPage() {
  return <MisInsigniasView />;
}
