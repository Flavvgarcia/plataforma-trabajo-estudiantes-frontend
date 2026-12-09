import { Suspense } from "react";
import { empresas } from "../data/empresas";
import EmpresaDetalleView from "../components/EmpresaDetalleView";

// Ids de los datos de ejemplo; las empresas reales (UUID) se resuelven al visitar la ruta.
export function generateStaticParams() {
  return empresas.map((empresa) => ({ id: empresa.id }));
}

async function DetalleContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EmpresaDetalleView id={id} />;
}

export default function EmpresaDetallePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={<div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-10"><div className="h-8 w-64 animate-pulse rounded-lg bg-[#E4E3F1]" /></div>}
    >
      <DetalleContent params={params} />
    </Suspense>
  );
}
