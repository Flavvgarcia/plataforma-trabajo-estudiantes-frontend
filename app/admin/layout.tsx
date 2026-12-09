import { AppShell } from "@/components/AppShell";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell
      variant="admin"
      user={{ name: "Administrador", role: "Admin" }}
    >
      {children}
    </AppShell>
  );
}