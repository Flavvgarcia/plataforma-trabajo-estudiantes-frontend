import { Suspense } from 'react';
import { VacanteEmpresaEsqueleto } from '@/components/empresa/vacantes/VacanteDetailView';
import { VacanteDetailView } from '@/components/empresa/vacantes/VacanteDetailView';

async function DetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VacanteDetailView vacanteId={id} />;
}

export default function EmpresaVacanteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<VacanteEmpresaEsqueleto />}>
      <DetailContent params={params} />
    </Suspense>
  );
}
