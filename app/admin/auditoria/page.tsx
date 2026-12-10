import type { Metadata } from "next";
import { AuditoriaView } from "@/components/admin/auditoria/AuditoriaView";



export const metadata: Metadata = {
  title: "Auditoría | Talented",
  description: "Consulta el registro de actividad de la plataforma.",
};

export default function AuditoriaPage() {
  return (
    <div
      lang="es"
      className={`text-tinta [color-scheme:light]`}
    >
      <AuditoriaView />
    </div>
  );
}