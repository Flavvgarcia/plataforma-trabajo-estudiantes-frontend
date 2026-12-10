import type { ReactNode } from "react";



export function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <div
      lang="es"
      className={`min-h-screen bg-fondo text-tinta [font-family:var(--font-talented-inter),Arial,sans-serif] [color-scheme:light]`}
    >
      {children}
    </div>
  );
}
