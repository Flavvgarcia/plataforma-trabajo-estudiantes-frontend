import type { Metadata } from "next";
import { EmpresasAdminView } from "@/components/admin/empresas/EmpresasAdminView";

export const metadata: Metadata = { title: "Empresas | Administración Talented" };

export default function AdminEmpresasPage() {
  return <EmpresasAdminView />;
}
