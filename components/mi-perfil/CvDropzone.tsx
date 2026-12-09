"use client";

import { useRef, useState } from "react";
import type { CvArchivoItem } from "./types";

interface CvDropzoneProps {
  cvs: CvArchivoItem[];
  isUploading?: boolean;
  isProcessing?: boolean;
  downloadingCvId?: string | null;
  deletingCvId?: string | null;
  disabled?: boolean;
  onFileSelected: (file: File) => void;
  onDownloadCv: (cv: CvArchivoItem) => void;
  onProcessCv: () => void;
  onDeleteCv: (cv: CvArchivoItem) => void;
}

const MAX_BYTES = 5 * 1024 * 1024;

function isValidPdfFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  if (!lower.endsWith(".pdf")) {
    return "Solo se aceptan archivos en formato PDF (.pdf).";
  }
  if (file.size === 0) {
    return "El archivo PDF está vacío.";
  }
  if (file.size > MAX_BYTES) {
    return "El archivo supera el límite máximo de 5 MB.";
  }
  return null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function CvDropzone({
  cvs,
  isUploading = false,
  isProcessing = false,
  downloadingCvId = null,
  deletingCvId = null,
  disabled = false,
  onFileSelected,
  onDownloadCv,
  onProcessCv,
  onDeleteCv,
}: CvDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const currentCv = cvs.find((item) => item.es_actual) ?? cvs[0] ?? null;
  const historyCvs = currentCv
    ? cvs.filter((item) => item.id !== currentCv.id)
    : [];

  const handleFiles = (files: FileList | null) => {
    if (disabled || isUploading || !files || files.length === 0) return;
    const file = files[0];
    const validationError = isValidPdfFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onFileSelected(file);
  };

  return (
    <div
      onDragOver={(event) => {
        if (disabled) return;
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        handleFiles(event.dataTransfer.files);
      }}
      className={`border-2 border-dashed border-[#3730A3] rounded-2xl px-5 py-6 text-center transition-colors ${
        isDragging ? "bg-[#EEEDFC]" : "bg-white"
      }`}
    >
      <input
        id="cv-file-input"
        name="archivo"
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        disabled={disabled || isUploading}
        className="sr-only"
        aria-label="Seleccionar archivo de CV en formato PDF"
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />

      <h2
        className="text-[18.72px] font-bold text-[#12122B]"
        style={{ fontFamily: "var(--font-talented-grotesk), sans-serif" }}
      >
        Arrastra tu CV aquí
      </h2>
      <p className="mt-1 text-[13px] text-[#4A4A68]">PDF · máx. 5 MB</p>

      <button
        type="button"
        disabled={disabled || isUploading}
        onClick={() => inputRef.current?.click()}
        className="mt-4 inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl border-[1.5px] border-[#3730A3] bg-white text-[#3730A3] font-bold text-[15px] hover:bg-[#EEEDFC] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        {isUploading ? "Subiendo PDF…" : "Elegir archivo"}
      </button>

      {currentCv ? (
        <div className="mt-4 rounded-xl bg-[#F7F6FC] border border-[#E4E3F1] p-3 text-left">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[12px] font-bold uppercase tracking-wide text-[#3730A3]">
                CV actual
              </p>
              <p className="text-[14px] font-bold text-[#12122B] truncate">
                {currentCv.nombre_original}
              </p>
              <p className="text-[12px] text-[#4A4A68]">
                {formatBytes(currentCv.tamano_bytes)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={disabled || downloadingCvId === currentCv.id}
                onClick={() => onDownloadCv(currentCv)}
                className="min-h-[36px] px-3 rounded-lg border border-[#3730A3] bg-white text-[12px] font-bold text-[#3730A3] hover:bg-[#EEEDFC] disabled:opacity-60 cursor-pointer"
              >
                {downloadingCvId === currentCv.id
                  ? "Descargando…"
                  : "Descargar PDF"}
              </button>
              <button
                type="button"
                disabled={disabled || isProcessing || isUploading}
                onClick={onProcessCv}
                className="min-h-[36px] px-3 rounded-lg bg-[#3730A3] text-[12px] font-bold text-white hover:bg-[#2E2785] disabled:opacity-60 cursor-pointer"
              >
                {isProcessing ? "Analizando…" : "Analizar CV"}
              </button>
              <button
                type="button"
                disabled={disabled || deletingCvId === currentCv.id}
                onClick={() => onDeleteCv(currentCv)}
                className="min-h-[36px] px-2.5 rounded-lg border border-[#E4E3F1] bg-white text-[12px] font-bold text-[#B42318] hover:bg-[#FEF3F2] disabled:opacity-60 cursor-pointer"
              >
                {deletingCvId === currentCv.id ? "Borrando…" : "Eliminar"}
              </button>
            </div>
          </div>

          {historyCvs.length > 0 ? (
            <div className="mt-2.5 pt-2.5 border-t border-[#E4E3F1]">
              <button
                type="button"
                onClick={() => setShowHistory((prev) => !prev)}
                className="text-[12px] font-bold text-[#3730A3] hover:underline cursor-pointer"
              >
                {showHistory
                  ? "Ocultar historial de CVs"
                  : `Historial de CVs (${historyCvs.length})`}
              </button>

              {showHistory ? (
                <ul className="mt-2 space-y-1.5">
                  {historyCvs.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white border border-[#E4E3F1] px-2.5 py-1.5 text-[12px]"
                    >
                      <span className="truncate text-[#12122B]">
                        {item.nombre_original} ({formatBytes(item.tamano_bytes)})
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={disabled || downloadingCvId === item.id}
                          onClick={() => onDownloadCv(item)}
                          className="font-bold text-[#3730A3] hover:underline cursor-pointer"
                        >
                          Descargar
                        </button>
                        <button
                          type="button"
                          disabled={disabled || deletingCvId === item.id}
                          onClick={() => onDeleteCv(item)}
                          className="font-bold text-[#B42318] hover:underline cursor-pointer"
                        >
                          Eliminar
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 text-[13px] font-medium text-[#B42318]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
