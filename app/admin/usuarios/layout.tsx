import type { ReactNode } from "react";
import { AdminSidebar } from "@/components/mis-cursos/AdminSidebar";
import { StudentLayout } from "@/components/navigation/StudentLayout";

// Reutiliza el sidebar de administración existente y las fuentes/fondo de StudentLayout.
// Cuando exista app/admin/layout.tsx compartido, este archivo se puede eliminar.
export default function AdminUsuariosLayout({ children }: { children: ReactNode }) {
  return (
    <StudentLayout>
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </StudentLayout>
  );
}
