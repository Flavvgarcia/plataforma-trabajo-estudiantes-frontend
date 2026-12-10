import { Suspense } from 'react';
import { VacanteDetailClient } from '@/components/vacantes/VacanteDetailClient';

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
    <Suspense
      fallback={
        <div className="min-h-screen bg-fondo px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl animate-pulse space-y-6">
            <div className="h-8 w-64 rounded-lg bg-linea" />
            <div className="h-40 rounded-2xl border border-linea bg-white p-5" />
          </div>
        </div>
      }
    >
      <VacanteDetailContent params={params} />
    </Suspense>
  );
}
