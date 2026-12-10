import { Suspense } from "react";
import { FormularioEsqueleto as EsqueletoRuta } from "../../components/Esqueletos";
import NuevaResenaView from "../../components/NuevaResenaView";

async function NuevaContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NuevaResenaView id={id} />;
}

export default function NuevaResenaPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<EsqueletoRuta />}>
      <NuevaContent params={params} />
    </Suspense>
  );
}
