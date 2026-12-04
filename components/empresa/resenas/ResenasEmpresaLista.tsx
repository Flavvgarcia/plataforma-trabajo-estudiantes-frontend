"use client";

import { useState } from "react";
import type { Resena } from "@/app/empresas/data/empresas";
import ResenaEmpresaCard from "./ResenaEmpresaCard";
import ResponderResenaForm from "./ResponderResenaForm";

type ResenasEmpresaListaProps = {
  resenas: Resena[];
  nombreEmpresa: string;
};

export default function ResenasEmpresaLista({
  resenas,
  nombreEmpresa,
}: ResenasEmpresaListaProps) {
  const [respondiendoId, setRespondiendoId] = useState<string | null>(null);
  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  const [reportadas, setReportadas] = useState<Set<string>>(new Set());

  if (resenas.length === 0) {
    return (
      <p className="rounded-2xl border border-[#E4E3F1] bg-white p-6 text-[15px] text-[#4A4A68]">
        Aún no hay reseñas de tu empresa.
      </p>
    );
  }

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
            onReportar={() =>
              setReportadas((prev) => new Set(prev).add(resena.id))
            }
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
    </div>
  );
}
