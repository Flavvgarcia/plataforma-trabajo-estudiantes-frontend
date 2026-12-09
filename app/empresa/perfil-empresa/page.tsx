import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { PerfilEmpresaView } from "@/components/empresa/perfil-empresa/PerfilEmpresaView";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Perfil de empresa · Talented",
  description:
    "Edita la información pública de tu empresa visible para los estudiantes en Talented.",
};

export default function PerfilEmpresaPage() {
  return (
    <div
      className={`${spaceGrotesk.variable} ${inter.variable} antialiased`}
      style={{ fontFamily: "var(--font-body), system-ui, sans-serif" }}
    >
      <PerfilEmpresaView />
    </div>
  );
}
