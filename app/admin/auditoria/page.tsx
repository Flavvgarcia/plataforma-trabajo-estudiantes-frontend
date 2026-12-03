import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { AdminNavigation } from "@/components/admin/auditoria/AdminNavigation";
import { AuditoriaView } from "@/components/admin/auditoria/AuditoriaView";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-talented-grotesk",
});

export const metadata: Metadata = {
  title: "Auditoría | Talented",
  description: "Consulta el registro de actividad de la plataforma.",
};

export default function AuditoriaPage() {
  return (
    <div
      lang="es"
      className={`${inter.className} ${spaceGrotesk.variable} flex min-h-dvh flex-col bg-[#F7F6FC] text-[#12122B] [color-scheme:light] lg:flex-row`}
    >
      <AdminNavigation />
      <AuditoriaView />
    </div>
  );
}
