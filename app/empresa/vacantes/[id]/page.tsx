import { Suspense } from 'react';
import { MOCK_VACANTES } from '@/components/empresa/vacantes/mockVacantes';
import { VacanteDetailView } from '@/components/empresa/vacantes/VacanteDetailView';

export function generateStaticParams() {
  return MOCK_VACANTES.map((v) => ({ id: v.id }));
}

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
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-[#E4E3F1]" />
        </div>
      }
    >
      <DetailContent params={params} />
    </Suspense>
  );
}
