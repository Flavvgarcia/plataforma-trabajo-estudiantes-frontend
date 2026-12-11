import { Suspense } from 'react';
import { VacanteEmpresaEsqueleto } from '@/components/empresa/vacantes/VacanteDetailView';
import { VacanteFormView } from '@/components/empresa/vacantes/VacanteFormView';

async function EditContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VacanteFormView mode="edit" vacanteId={id} />;
}

export default function EditarVacantePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<VacanteEmpresaEsqueleto />}>
      <EditContent params={params} />
    </Suspense>
  );
}
