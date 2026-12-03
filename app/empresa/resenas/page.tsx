import { notFound } from "next/navigation";
import {
  getEmpresaById,
  getResenasByEmpresa,
} from "@/app/empresas/data/empresas";
import FuenteExternaCard from "@/app/empresas/components/FuenteExternaCard";
import CalificacionGeneral from "@/components/empresa/resenas/CalificacionGeneral";
import ResenasEmpresaLista from "@/components/empresa/resenas/ResenasEmpresaLista";
import { EMPRESA_ACTUAL_ID } from "../data/sesion";

export default function EmpresaResenasPage() {
  const empresa = getEmpresaById(EMPRESA_ACTUAL_ID);

  if (!empresa) {
    notFound();
  }

  const resenas = getResenasByEmpresa(empresa.id);

  return (
    <main className="min-h-screen bg-[#F7F6FC] px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
      <h1 className="text-3xl font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
        Reseñas
      </h1>
      <p className="mt-2 text-[15px] text-[#4A4A68]">
        Lo que dicen los estudiantes de tu empresa
      </p>

      <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <CalificacionGeneral empresa={empresa} />
          {empresa.fuenteExterna && (
            <FuenteExternaCard fuente={empresa.fuenteExterna} />
          )}
        </div>

        <ResenasEmpresaLista resenas={resenas} nombreEmpresa={empresa.nombre} />
      </div>
    </main>
  );
}
