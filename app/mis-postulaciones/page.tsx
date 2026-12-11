import type { Metadata } from "next";
import { MisPostulacionesView } from "@/components/postulaciones/MisPostulacionesView";

export const metadata: Metadata = {
  title: "Mis postulaciones | Talented",
  description: "Las vacantes a las que te postulaste y las invitaciones de empresas.",
};

export default function MisPostulacionesPage() {
  return <MisPostulacionesView />;
}
