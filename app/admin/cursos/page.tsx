import type { Metadata } from "next";
import { AdminCursos } from "@/components/admin/cursos/AdminCursos";

export const metadata: Metadata = {
  title: "Cursos con IA | Talented",
  description: "Consulta el desempeño de los cursos y revisa sus reportes.",
};

export default function AdminCursosPage() {
  return <AdminCursos />;
}
