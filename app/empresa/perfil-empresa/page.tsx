import type { Metadata } from "next";
import { PerfilEmpresaView } from "@/components/empresa/perfil-empresa/PerfilEmpresaView";



export const metadata: Metadata = {
  title: "Perfil de empresa · Talented",
  description:
    "Edita la información pública de tu empresa visible para los estudiantes en Talented.",
};

export default function PerfilEmpresaPage() {
  return (
    <div
      className="antialiased"
      style={{ fontFamily: "var(--font-body), system-ui, sans-serif" }}
    >
      <PerfilEmpresaView />
    </div>
  );
}
