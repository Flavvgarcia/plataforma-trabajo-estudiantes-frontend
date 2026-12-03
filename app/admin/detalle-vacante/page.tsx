import type { Metadata } from "next";
import { AdminVacanteView } from "@/components/admin/detalle-vacante/AdminVacanteView";

export const metadata: Metadata = {
  title: "Detalle de vacante · Administración | Talented",
  description:
    "Revisión, validación de vigencia y moderación de vacantes publicadas por empresas.",
};

export default function AdminDetalleVacantePage() {
  return <AdminVacanteView />;
}
