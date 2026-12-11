import { Suspense } from "react";
import Link from "next/link";
import AdaptedResume, { CvEsqueleto } from "@/components/mis-cvs/AdaptedResume";
import { isUuid } from "@/components/mis-cvs/resume";

export const metadata = { title: "Mis CVs · Talented" };

async function ResumeForVacancy({ searchParams }: PageProps<"/mis-cvs">) {
  const { vacante_id: id } = await searchParams;
  if (id !== undefined && (typeof id !== "string" || !isUuid(id))) {
    return (
      <div className="mx-auto w-full max-w-6xl pt-2 lg:pt-4">
        <h1 className="text-[24px] font-bold">Enlace de vacante inválido</h1>
        <Link href="/mis-cvs" className="mt-2 inline-block font-semibold text-marca underline">Abrir Mis CVs</Link>
      </div>
    );
  }
  return <AdaptedResume key={id ?? "historial"} vacancyId={id?.toLowerCase() ?? null} />;
}

export default function MisCvsPage(props: PageProps<"/mis-cvs">) {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-6xl pt-2 lg:pt-4"><CvEsqueleto /></div>}>
      <ResumeForVacancy {...props} />
    </Suspense>
  );
}
