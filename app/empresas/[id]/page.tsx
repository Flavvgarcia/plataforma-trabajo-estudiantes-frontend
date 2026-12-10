import { Suspense } from "react";
import EmpresaDetalleView from "../components/EmpresaDetalleView";
import { EmpresaDetalleEsqueleto as EsqueletoRuta } from "../components/Esqueletos";

async function DetalleContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EmpresaDetalleView id={id} />;
}

export default function EmpresaDetallePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<EsqueletoRuta />}>
      <DetalleContent params={params} />
    </Suspense>
  );
}
