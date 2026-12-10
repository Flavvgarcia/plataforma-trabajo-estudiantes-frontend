import { Suspense } from 'react';
import { VacanteDetailClient, VacanteDetalleEsqueleto } from '@/components/vacantes/VacanteDetailClient';

async function VacanteDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VacanteDetailClient vacanteId={id} />;
}

export default function VacanteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<VacanteDetalleEsqueleto />}>
      <VacanteDetailContent params={params} />
    </Suspense>
  );
}
