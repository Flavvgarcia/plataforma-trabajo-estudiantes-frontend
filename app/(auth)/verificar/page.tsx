import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { FormularioVerificacion } from "@/components/insignias/VerificarInsignia";

export const metadata: Metadata = {
  title: "Verificar insignia · Talented",
  description: "Comprueba que una insignia de Talented es válida con su código.",
};

export default function VerificarPage() {
  return (
    <AuthShell subtitle="Verifica una insignia de Talented">
      <FormularioVerificacion />
    </AuthShell>
  );
}
