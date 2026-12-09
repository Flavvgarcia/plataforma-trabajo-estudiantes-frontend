import { VacancyModality, VacancySource } from "./types";

interface DistributionSectionProps {
  modalities: VacancyModality[];
  sources: VacancySource[];
}

export function DistributionSection({
  modalities,
  sources,
}: DistributionSectionProps) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const totalPct = modalities.reduce((sum, item) => sum + item.percentage, 0);

  const activeModalities = modalities.filter((item) => item.percentage > 0);
  const gapRatio = activeModalities.length > 1 ? 0.015 : 0;

  const segments = activeModalities.reduce<
    Array<{
      name: string;
      color: string;
      dashLength: number;
      dashOffset: number;
      nextOffset: number;
    }>
  >((acc, item) => {
    const share = totalPct > 0 ? item.percentage / totalPct : 0;
    const prevOffset = acc.length > 0 ? acc[acc.length - 1].nextOffset : 0;
    const dashLength = Math.max(0, circumference * Math.max(0, share - gapRatio));
    const dashOffset = -(circumference * prevOffset);

    acc.push({
      name: item.name,
      color: item.color,
      dashLength,
      dashOffset,
      nextOffset: prevOffset + share,
    });
    return acc;
  }, []);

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
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#EEEDFC"
                strokeWidth="14"
              />
              {segments.map((segment) => (
                <circle
                  key={segment.name}
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth="14"
                  strokeDasharray={`${segment.dashLength} ${circumference}`}
                  strokeDashoffset={segment.dashOffset}
                  strokeLinecap="round"
                />
              ))}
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
