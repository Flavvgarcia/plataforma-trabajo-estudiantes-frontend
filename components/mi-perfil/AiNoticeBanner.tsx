"use client";

import { useEffect, useState } from "react";

interface AiNoticeBannerProps {
  hasExtractedData: boolean;
  datosRevisados: boolean;
  isConfirmingReview: boolean;
  disabled?: boolean;
  onConfirmReviewed: () => Promise<void>;
}

export function AiNoticeBanner({
  hasExtractedData,
  datosRevisados,
  isConfirmingReview,
  disabled = false,
  onConfirmReviewed,
}: AiNoticeBannerProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [details, setDetails] = useState("");
  const [reported, setReported] = useState(false);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!details.trim()) return;
    setDetails("");
    setIsModalOpen(false);
    setReported(true);
  };

  return (
    <>
      <div className="bg-[#DCD9FA] border border-[#3730A3] rounded-xl px-4 py-3 text-[13px] leading-snug">
        <strong className="font-bold text-[#3730A3]">
          Extraído de tu CV.
        </strong>{" "}
        <span className="text-[#4A4A68]">
          Revisa y corrige los datos que detectamos automáticamente.
        </span>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {datosRevisados ? (
            <span className="text-[12px] font-bold text-[#15803D]">
              Datos marcados como revisados ✓
            </span>
          ) : hasExtractedData ? (
            <button
              type="button"
              disabled={disabled || isConfirmingReview}
              onClick={() => void onConfirmReviewed()}
              className="min-h-[32px] rounded-lg bg-[#3730A3] px-3 text-[12px] font-bold text-white hover:bg-[#2E2785] disabled:opacity-60 cursor-pointer"
            >
              {isConfirmingReview ? "Confirmando…" : "Marcar como revisado"}
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="font-bold text-[#3730A3] hover:underline cursor-pointer"
          >
            Reportar error
          </button>
        </div>

        {reported ? (
          <p className="mt-1.5 text-[12px] font-medium text-[#15803D]">
            Reporte registrado localmente (el módulo de moderación en el servidor
            está pendiente).
          </p>
        ) : null}
      </div>

      {isModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-error-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#12122B]/40 p-4"
        >
          <div className="w-full max-w-md bg-white border-[1.5px] border-[#3730A3] rounded-2xl p-5 shadow-xl">
            <h3
              id="ai-error-modal-title"
              className="text-[18px] font-bold text-[#12122B]"
              style={{ fontFamily: "var(--font-talented-grotesk), sans-serif" }}
            >
              Reportar error de extracción
            </h3>
            <p className="mt-1 text-[13px] text-[#4A4A68]">
              Cuéntanos qué dato se detectó mal para tenerlo en cuenta y
              mejorar el extractor.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="ai-error-details"
                  className="block text-[13px] font-bold text-[#12122B] mb-1.5"
                >
                  Descripción del error
                </label>
                <textarea
                  id="ai-error-details"
                  name="details"
                  rows={3}
                  required
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                  placeholder="Ej. Mi semestre actual es 7.º, no 5.º"
                  className="w-full rounded-xl border border-[#E4E3F1] px-3.5 py-2.5 text-[14px] text-[#12122B] placeholder:text-[#6B6A8A] focus:outline-none focus:border-[#3730A3]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-[44px] px-4 rounded-xl border border-[#E4E3F1] bg-white text-[14px] font-bold text-[#4A4A68] hover:bg-[#F7F6FC] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!details.trim()}
                  className="min-h-[44px] px-5 rounded-xl bg-[#3730A3] text-white text-[14px] font-bold hover:bg-[#2E2785] disabled:opacity-60 cursor-pointer"
                >
                  Confirmar
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
