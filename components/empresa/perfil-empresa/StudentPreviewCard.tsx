import { Star } from "lucide-react";
import { Card, Chip } from "@/components/ui";
import { CompanyAvatar } from "./CompanyAvatar";

interface StudentPreviewCardProps {
  name: string;
  sector: string;
  city: string;
  logoUrl: string | null;
  rating: number;
  reviewsCount: number;
  verified: boolean;
}

export function StudentPreviewCard({
  name,
  sector,
  city,
  logoUrl,
  rating,
  reviewsCount,
  verified,
}: StudentPreviewCardProps) {
  const trimmedName = name.trim();
  const displayName = trimmedName || "Tu empresa";
  const metaParts = [sector.trim(), city.trim()].filter(Boolean);
  const displayMeta = metaParts.join(" · ") || "Sector · Ciudad";
  const filledStars = Math.round(rating);

  return (
    <aside
      aria-label="Vista previa y verificación de empresa"
      className="flex flex-col gap-4"
    >
      <Card className="!gap-3 !p-5">
        <p className="text-[13px] leading-[1.35] font-normal tracking-[0.02em] text-[#4A4A68] uppercase">
          Así te ven los estudiantes
        </p>

        <div className="flex items-center gap-3">
          <CompanyAvatar name={trimmedName} logoUrl={logoUrl} size="md" />
          <div className="min-w-0">
            <h2 className="truncate text-[18.72px] leading-[1.25] font-bold text-[#12122B]">
              {displayName}
            </h2>
            <p className="mt-0.5 truncate text-[13px] leading-[1.35] text-[#4A4A68]">
              {displayMeta}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-0.5">
          <div
            className="flex items-center gap-0.5 text-[#B45309]"
            role="img"
            aria-label={`Calificación de ${rating.toFixed(1)} de 5 estrellas`}
          >
            {Array.from({ length: 5 }, (_, index) => {
              const isFilled = index < filledStars;
              return (
                <Star
                  key={index}
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill={isFilled ? "currentColor" : "none"}
                  strokeWidth={2}
                />
              );
            })}
          </div>
          <span className="text-[16px] leading-none font-bold text-[#12122B]">
            {rating.toFixed(1)}
          </span>
        </div>

        <p className="text-[13px] leading-[1.35] text-[#4A4A68]">
          {reviewsCount === 1
            ? "1 reseña verificada"
            : `${reviewsCount} reseñas verificadas`}
        </p>
      </Card>

      <Card className="!items-start !gap-2.5 !p-5">
        {verified ? (
          <>
            <Chip tone="ok">Empresa verificada</Chip>
            <p className="text-[13px] leading-[1.45] text-[#4A4A68]">
              Tu empresa fue verificada por el equipo de Talented.
            </p>
          </>
        ) : (
          <>
            <Chip tone="gap">Verificación pendiente</Chip>
            <p className="text-[13px] leading-[1.45] text-[#4A4A68]">
              Tu perfil está en revisión por el equipo de Talented.
            </p>
          </>
        )}
      </Card>
    </aside>
  );
}
