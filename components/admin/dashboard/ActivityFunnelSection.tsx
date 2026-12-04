import { StudentFunnelStep } from "./types";

interface ActivityFunnelSectionProps {
  funnelSteps: StudentFunnelStep[];
}

export function ActivityFunnelSection({
  funnelSteps,
}: ActivityFunnelSectionProps) {
  const maxFunnelCount = funnelSteps[0]?.count || 2480;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Gráfica de Usuarios activos por semana */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#E4E3F1] bg-white p-6 shadow-2xs">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            Usuarios activos por semana
          </h3>
          <span className="rounded-full bg-[#EEEDFC] px-2.5 py-0.5 text-xs font-semibold text-[#3730A3]">
            +202 % en 12 semanas
          </span>
        </div>

        <div className="relative mt-6 flex-1">
          {/* Eje Y y líneas guía horizontales */}
          <div className="flex h-44 flex-col justify-between text-xs text-[#8B8BA7]">
            <div className="flex items-center gap-2">
              <span className="w-10 text-right">2,600</span>
              <div className="h-px flex-1 border-b border-dashed border-[#E4E3F1]" />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-10 text-right">1,300</span>
              <div className="h-px flex-1 border-b border-dashed border-[#E4E3F1]" />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-10 text-right">0</span>
              <div className="h-px flex-1 border-b border-[#E4E3F1]" />
            </div>
          </div>

          {/* Curva SVG superpuesta con gradiente */}
          <div className="absolute inset-0 ml-12 mr-2">
            <svg
              viewBox="0 0 460 176"
              className="size-full overflow-visible"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="weeklyActiveGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#3730A3" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#3730A3" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Área bajo la curva */}
              <path
                d="M 10 125 C 90 120, 160 108, 230 92 C 300 75, 380 45, 445 18 L 445 176 L 10 176 Z"
                fill="url(#weeklyActiveGradient)"
              />

              {/* Línea principal */}
              <path
                d="M 10 125 C 90 120, 160 108, 230 92 C 300 75, 380 45, 445 18"
                fill="none"
                stroke="#3730A3"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Punto final destacado */}
              <circle
                cx="445"
                cy="18"
                r="5"
                fill="#F59E0B"
                stroke="#3730A3"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        {/* Eje X */}
        <div className="mt-3 flex justify-between pl-12 pr-2 text-xs text-[#8B8BA7]">
          <span>Sem 1</span>
          <span>Sem 6</span>
          <span>Sem 12</span>
        </div>
      </div>

      {/* Embudo del estudiante */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#E4E3F1] bg-white p-6 shadow-2xs">
        <div>
          <h3 className="text-base font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            Embudo del estudiante
          </h3>

          <div className="mt-6 flex flex-col gap-4">
            {funnelSteps.map((step) => {
              const widthPercentage = Math.round(
                (step.count / maxFunnelCount) * 100
              );

              return (
                <div
                  key={step.label}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="w-36 shrink-0 font-medium text-[#12122B] sm:w-40">
                    {step.label}
                  </span>

                  <div className="relative h-2 flex-1 rounded-full bg-[#EEEDFC]">
                    <div
                      style={{ width: `${widthPercentage}%` }}
                      className="h-2 rounded-full bg-[#3730A3]"
                    />
                  </div>

                  <span className="w-16 shrink-0 text-right font-bold text-[#12122B]">
                    {step.count.toLocaleString("en-US")}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
