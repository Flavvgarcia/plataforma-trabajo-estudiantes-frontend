import { Suspense } from "react";
import NuevaResenaView from "../../components/NuevaResenaView";

async function NuevaContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NuevaResenaView id={id} />;
}

export default function NuevaResenaPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={<div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-10"><div className="h-8 w-64 animate-pulse rounded-lg bg-[#E4E3F1]" /></div>}
    >
      <NuevaContent params={params} />
    </Suspense>
  );
}
