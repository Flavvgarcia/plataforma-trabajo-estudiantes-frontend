"use client";

import { CheckCircleIcon, EmptyCircleIcon } from "./icons";
import type { VisibilidadSettings } from "./types";

export type VisibilityToggleSection =
  | "estudios"
  | "experiencias"
  | "habilidades"
  | "idiomas"
  | "resumen"
  | "insignias";

interface PrivacySettingsCardProps {
  visibilidad: VisibilidadSettings;
  disabled?: boolean;
  isSaving?: boolean;
  onToggle: (section: VisibilityToggleSection) => void;
}

const PRIVACY_ITEMS: { key: VisibilityToggleSection; label: string }[] = [
  { key: "estudios", label: "Estudios" },
  { key: "experiencias", label: "Experiencia" },
  { key: "habilidades", label: "Habilidades" },
  { key: "idiomas", label: "Idiomas" },
  { key: "resumen", label: "Notas" },
  { key: "insignias", label: "Insignias" },
];

export function PrivacySettingsCard({
  visibilidad,
  disabled = false,
  isSaving = false,
  onToggle,
}: PrivacySettingsCardProps) {
  return (
    <section
      aria-labelledby="privacy-heading"
      className="lg:bg-white lg:border lg:border-[#E4E3F1] lg:rounded-2xl lg:p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="privacy-heading"
          className="text-[18.72px] font-bold text-[#12122B]"
          style={{ fontFamily: "var(--font-talented-grotesk), sans-serif" }}
        >
          ¿Qué ven las empresas?
        </h2>
        {isSaving ? (
          <span className="text-[12px] font-medium text-[#4A4A68]">
            Actualizando…
          </span>
        ) : null}
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5 lg:gap-3">
        {PRIVACY_ITEMS.map(({ key, label }) => {
          const isPublic =
            key === "estudios"
              ? visibilidad.estudios && visibilidad.datos_academicos
              : visibilidad[key];

          return (
            <button
              key={key}
              type="button"
              role="switch"
              aria-checked={isPublic}
              aria-label={`${label}: ${isPublic ? "Público" : "Privado"}`}
              disabled={disabled || isSaving}
              onClick={() => onToggle(key)}
              className="min-h-[54px] bg-white border border-[#E4E3F1] rounded-xl px-4 py-2.5 flex items-center justify-between text-left hover:border-[#3730A3]/40 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <div>
                <p className="text-[13px] font-bold text-[#12122B]">{label}</p>
                <p className="text-[13px] font-bold text-[#4A4A68]">
                  {isPublic ? "Público" : "Privado"}
                </p>
              </div>
              {isPublic ? (
                <CheckCircleIcon className="shrink-0" />
              ) : (
                <EmptyCircleIcon className="shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
