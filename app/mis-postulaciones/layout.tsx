import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { StudentLayout } from "@/components/navigation/StudentLayout";

export default function MisPostulacionesLayout({ children }: { children: ReactNode }) {
  return <StudentLayout><AppShell variant="estudiante">{children}</AppShell></StudentLayout>;
}
