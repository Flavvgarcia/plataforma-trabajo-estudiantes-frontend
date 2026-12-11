"use client";

import { useState } from "react";
import ReportarResenaModal from "./ReportarResenaModal";
import ResenaEmpresaCard from "./ResenaEmpresaCard";
import type { CategoriaReporte, ResenaEmpresa } from "./types";

type ResenasEmpresaListaProps = {
  resenas: ResenaEmpresa[];
  /** Ids de reseñas que esta cuenta ya reportó. */
  reportadasIniciales: string[];
  onReportar: (resena: ResenaEmpresa, categoria: CategoriaReporte, detalle: string) => Promise<void>;
  onAviso: (mensaje: string) => void;
};

export default function ResenasEmpresaLista({
  resenas,
  reportadasIniciales,
  onReportar,
  onAviso,
}: ResenasEmpresaListaProps) {
  const [reportadas, setReportadas] = useState<Set<string>>(() => new Set(reportadasIniciales));
  const [reportando, setReportando] = useState<ResenaEmpresa | null>(null);

  if (resenas.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-linea bg-white p-6 text-center text-[14px] text-pizarra">
        Aún no hay reseñas de tu empresa.
      </p>
    );
  }

  const confirmarReporte = async (categoria: CategoriaReporte, detalle: string) => {
    if (!reportando) return;
    await onReportar(reportando, categoria, detalle);
    setReportadas((prev) => new Set(prev).add(reportando.id));
    setReportando(null);
    onAviso("Reporte enviado. Un administrador lo revisará.");
  };

  return (
    <div className="flex flex-col gap-3">
      {resenas.map((resena) => (
        <div key={resena.id}>
          <ResenaEmpresaCard
            resena={resena}
            reportada={reportadas.has(resena.id)}
            onReportar={() => setReportando(resena)}
          />
        </div>
      ))}

      {reportando && (
        <ReportarResenaModal
          resena={reportando}
          onConfirmar={confirmarReporte}
          onCerrar={() => setReportando(null)}
        />
      )}
    </div>
  );
}
