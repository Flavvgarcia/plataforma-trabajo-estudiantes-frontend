import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { StudentLayout } from "@/components/navigation/StudentLayout";

export const metadata: Metadata = {
  title: "Inicio | Talented",
  description: "Panel de bienvenida y flujo rápido para estudiantes en Talented.",
};

export default function InicioLayout({ children }: { children: ReactNode }) {
  return (
    <StudentLayout>
      <AppShell variant="estudiante">{children}</AppShell>
    </StudentLayout>
  );
}