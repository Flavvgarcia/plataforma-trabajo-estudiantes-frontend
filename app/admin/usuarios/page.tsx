import type { Metadata } from "next";
import { UsuariosAdminView } from "@/components/admin/usuarios/UsuariosAdminView";

export const metadata: Metadata = {
  title: "Usuarios · Administración · Talented",
};

export default function AdminUsuariosPage() {
  return <UsuariosAdminView />;
}
