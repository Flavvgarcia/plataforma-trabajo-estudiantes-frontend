import { notFound } from "next/navigation";
import { CandidatoProfileView } from "@/components/empresa/candidatos/CandidatoProfileView";
import { getCandidateById } from "@/components/empresa/candidatos/data";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const candidate = getCandidateById(id);

  if (!candidate) {
    notFound();
  }

  return <CandidatoProfileView candidate={candidate} />;
}
