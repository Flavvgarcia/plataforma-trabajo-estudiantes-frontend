import type { ReactNode } from "react";



export default function CandidatosLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className={`min-h-full bg-fondo text-tinta antialiased`}
      style={{ fontFamily: "var(--font-talented-inter), Inter, sans-serif" }}
    >
      {children}
    </div>
  );
}
