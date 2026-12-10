import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/AppShell";



export const metadata: Metadata = {
  title: "Vacantes | Talented",
  description:
    "Explora vacantes compatibles con tu perfil, revisa tus gaps y prepárate para postularte.",
};

export default function VacantesLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`min-h-screen bg-fondo text-tinta antialiased [color-scheme:light]`}
      style={{ fontFamily: "var(--font-talented-inter), Inter, sans-serif" }}
    >
      <Suspense fallback={null}>
        <AppShell variant="estudiante">{children}</AppShell>
      </Suspense>
    </div>
  );
}
