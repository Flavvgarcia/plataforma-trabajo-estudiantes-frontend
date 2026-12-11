import { Suspense } from "react";
import { CandidatoEsqueleto, CandidatoProfileView } from "@/components/empresa/candidatos/CandidatoProfileView";

async function Contenido({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CandidatoProfileView estudianteId={id} />;
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<CandidatoEsqueleto />}>
      <Contenido params={params} />
    </Suspense>
  );
}
