"use client";

import { useState } from "react";
import ReportarResenaModal from "./ReportarResenaModal";
import ResenaEmpresaCard from "./ResenaEmpresaCard";
import ResponderResenaForm from "./ResponderResenaForm";
import type { CategoriaReporte, ResenaEmpresa } from "./types";

type ResenasEmpresaListaProps = {
  resenas: ResenaEmpresa[];
  nombreEmpresa: string;
  /** Ids de reseñas que esta cuenta ya reportó. */
  reportadasIniciales: string[];
  onReportar: (resena: ResenaEmpresa, categoria: CategoriaReporte, detalle: string) => Promise<void>;
  onAviso: (mensaje: string) => void;
};

export default function ResenasEmpresaLista({
  resenas,
  nombreEmpresa,
  reportadasIniciales,
  onReportar,
  onAviso,
}: ResenasEmpresaListaProps) {
  const [respondiendoId, setRespondiendoId] = useState<string | null>(null);
  // TODO(backend): no existe endpoint para responder reseñas; la respuesta solo vive en pantalla.
  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  const [reportadas, setReportadas] = useState<Set<string>>(() => new Set(reportadasIniciales));
  const [reportando, setReportando] = useState<ResenaEmpresa | null>(null);

  if (resenas.length === 0) {
    return (
      <p className="rounded-2xl border border-[#E4E3F1] bg-white p-6 text-[15px] text-[#4A4A68]">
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
    <div className="flex flex-col gap-5">
      {resenas.map((resena) => (
        <div key={resena.id} className="flex flex-col gap-5">
          <ResenaEmpresaCard
            resena={resena}
            nombreEmpresa={nombreEmpresa}
            respuesta={respuestas[resena.id]}
            reportada={reportadas.has(resena.id)}
            respondiendo={respondiendoId === resena.id}
            onResponder={() => setRespondiendoId(resena.id)}
            onReportar={() => setReportando(resena)}
          />

          {respondiendoId === resena.id && (
            <ResponderResenaForm
              onCancelar={() => setRespondiendoId(null)}
              onPublicar={(respuesta) => {
                setRespuestas((prev) => ({ ...prev, [resena.id]: respuesta }));
                setRespondiendoId(null);
              }}
            />
          )}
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
