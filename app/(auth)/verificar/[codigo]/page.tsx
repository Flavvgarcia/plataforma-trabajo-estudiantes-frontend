import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerificarInsignia } from "@/components/insignias/VerificarInsignia";

export const metadata: Metadata = {
  title: "Verificación de insignia · Talented",
};

async function Resultado({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  return <VerificarInsignia codigo={decodeURIComponent(codigo)} />;
}

export default function VerificarCodigoPage({ params }: { params: Promise<{ codigo: string }> }) {
  return (
    <AuthShell subtitle="Verificación de insignia">
      <Suspense fallback={<p className="mt-6 text-[14px] text-[#4A4A68]">Verificando…</p>}>
        <Resultado params={params} />
      </Suspense>
    </AuthShell>
  );
}
