import { Suspense } from "react";
import { CandidatoProfileView } from "@/components/empresa/candidatos/CandidatoProfileView";

async function Contenido({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CandidatoProfileView estudianteId={id} />;
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white" />}>
      <Contenido params={params} />
    </Suspense>
  );
}
