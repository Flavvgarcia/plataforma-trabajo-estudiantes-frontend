"use client";

import type { CvExtraidoResumen } from "./types";

export type CvAnalysisStatus =
  | "idle"
  | "uploading"
  | "processing"
  | "completed"
  | "error";

interface AiAnalysisCardProps {
  status: CvAnalysisStatus;
  progress: number;
  fileName?: string;
  extractedSummary?: CvExtraidoResumen | null;
  errorMessage?: string | null;
}

export function AiAnalysisCard({
  status,
  progress,
  fileName,
  extractedSummary,
  errorMessage,
}: AiAnalysisCardProps) {
  const clamped = Math.min(100, Math.max(0, progress));

  const title =
    status === "uploading"
      ? "Subiendo tu CV…"
      : status === "processing"
        ? "Analizando tu CV…"
        : status === "completed"
          ? "Análisis completado · revisa tus datos"
          : status === "error"
            ? "No se pudo analizar el CV"
            : fileName
              ? "CV listo para analizar"
              : "Sube tu CV para extraer tus datos";

  const subtitle =
    status === "error"
      ? errorMessage ?? "Verifica que tu PDF tenga texto seleccionable."
      : status === "completed"
        ? extractedSummary
          ? `100 % · ${extractedSummary.habilidades} habilidades · ${extractedSummary.idiomas} idiomas · ${extractedSummary.estudios} estudios · ${extractedSummary.experiencias} experiencias`
          : `100 % · ${fileName ? `extraído de ${fileName}` : "listo para revisar"}`
        : status === "uploading" || status === "processing"
          ? `${clamped} % · procesando tu documento PDF`
          : fileName
            ? `Archivo actual: ${fileName}`
            : "0 % · sube un archivo PDF para autocompletar tu perfil";

  return (
    <div className="bg-white border border-[#E4E3F1] rounded-2xl p-4">
      <p className="text-[16px] font-bold text-[#12122B]">{title}</p>

      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progreso de análisis de CV"
        className="mt-3 h-2 w-full rounded-full bg-[#EEEDFC] overflow-hidden"
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            status === "error" ? "bg-[#B42318]" : "bg-[#3730A3]"
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>

      <p
        className={`mt-2.5 text-[13px] ${
          status === "error" ? "font-medium text-[#B42318]" : "text-[#4A4A68]"
        }`}
      >
        {subtitle}
      </p>
    </div>
  );
}
