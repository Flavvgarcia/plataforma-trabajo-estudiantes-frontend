import { VacancyModality, VacancySource } from "./types";

interface DistributionSectionProps {
  modalities: VacancyModality[];
  sources: VacancySource[];
}

export function DistributionSection({
  modalities,
  sources,
}: DistributionSectionProps) {
  // Configuración geométrica para gráfica de dona SVG
  const radius = 46;
  const circumference = 2 * Math.PI * radius; // ~289

  const hibridoLength = circumference * 0.395;
  const remotoLength = circumference * 0.365;
  const presencialLength = circumference * 0.195;

  const hibridoOffset = 0;
  const remotoOffset = -(circumference * 0.41);
  const presencialOffset = -(circumference * 0.79);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Vacantes por modalidad */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#E4E3F1] bg-white p-6 shadow-2xs">
        <h3 className="text-base font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
          Vacantes por modalidad
        </h3>

        <div className="my-auto flex flex-col items-center justify-center gap-8 py-4 sm:flex-row sm:gap-10">
          <div className="relative size-36 shrink-0">
            <svg
              viewBox="0 0 120 120"
              className="size-full -rotate-90"
              aria-hidden="true"
            >
              {/* Segmento Híbrido (41%) */}
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#3730A3"
                strokeWidth="14"
                strokeDasharray={`${hibridoLength} ${circumference}`}
                strokeDashoffset={hibridoOffset}
                strokeLinecap="round"
              />

              {/* Segmento Remoto (38%) */}
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#6366F1"
                strokeWidth="14"
                strokeDasharray={`${remotoLength} ${circumference}`}
                strokeDashoffset={remotoOffset}
                strokeLinecap="round"
              />

              {/* Segmento Presencial (21%) */}
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="14"
                strokeDasharray={`${presencialLength} ${circumference}`}
                strokeDashoffset={presencialOffset}
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="flex flex-col gap-3">
            {modalities.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-2.5 text-sm"
              >
                <span
                  style={{ backgroundColor: item.color }}
                  className="size-3 shrink-0 rounded-xs"
                />
                <span className="font-medium text-[#4A4A68]">
                  {item.name} <span className="text-[#8B8BA7]">·</span>{" "}
                  <strong className="text-[#12122B]">
                    {item.percentage} %
                  </strong>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fuente de las vacantes */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#E4E3F1] bg-white p-6 shadow-2xs">
        <h3 className="text-base font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
          Fuente de las vacantes
        </h3>

        <div className="my-auto flex flex-col gap-5 py-4">
          {sources.map((source) => (
            <div key={source.name} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#12122B]">
                  {source.name}
                </span>
                <span className="font-bold text-[#12122B]">
                  {source.percentage} %
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-[#EEEDFC]">
                <div
                  style={{ width: `${source.percentage}%` }}
                  className="h-2 rounded-full bg-[#3730A3]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
