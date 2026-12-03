import { AppShell } from "@/components/AppShell";

export default function EmpresaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell
      variant="empresa"
      user={{ name: "TechNova S.A.", role: "Empresa verificada" }}
    >
      {children}
    </AppShell>
  );
}