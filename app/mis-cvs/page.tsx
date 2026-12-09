import { Suspense } from "react";
import Link from "next/link";
import AdaptedResume from "@/components/mis-cvs/AdaptedResume";
import { isUuid } from "@/components/mis-cvs/resume";

export const metadata = { title: "Mis CVs · Talented" };

async function ResumeForVacancy({ searchParams }: PageProps<"/mis-cvs">) {
  const { vacante_id: id } = await searchParams;
  if (id !== undefined && (typeof id !== "string" || !isUuid(id))) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-bold">Enlace de vacante inválido</h1>
        <Link href="/mis-cvs" className="text-indigo-800 underline">Abrir Mis CVs</Link>
      </div>
    );
  }
  return <AdaptedResume key={id ?? "historial"} vacancyId={id?.toLowerCase() ?? null} />;
}

export default function MisCvsPage(props: PageProps<"/mis-cvs">) {
  return (
    <Suspense fallback={<p role="status" className="p-6">Cargando tus CV…</p>}>
      <ResumeForVacancy {...props} />
    </Suspense>
  );
}
