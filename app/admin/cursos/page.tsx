import type { Metadata } from "next";
import { AdminCursos } from "@/components/admin/cursos/AdminCursos";

export const metadata: Metadata = {
  title: "Cursos con IA | Talented",
  description: "Consulta el catálogo de cursos, sus resultados y su disponibilidad.",
};

export default function AdminCursosPage() {
  return <AdminCursos />;
}
