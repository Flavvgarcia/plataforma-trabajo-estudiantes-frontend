import { StudentFunnelStep, WeeklyActiveUsers } from "./types";

interface ActivityFunnelSectionProps {
  weeklyActiveUsers: WeeklyActiveUsers[];
  weeklyBadgeText?: string;
  funnelSteps: StudentFunnelStep[];
}

function buildChartPoints(series: WeeklyActiveUsers[]) {
  const width = 460;
  const height = 176;
  const padX = 10;
  const topPad = 18;
  const bottomPad = 14;
  const usableHeight = height - topPad - bottomPad;

  const maxRaw = Math.max(...series.map((p) => p.users), 0);
  const axisMax = maxRaw <= 10 ? 10 : Math.ceil((maxRaw * 1.1) / 10) * 10;

  if (series.length === 0) {
    return {
      linePath: `M ${padX} ${height - bottomPad} L ${width - padX} ${height - bottomPad}`,
      areaPath: `M ${padX} ${height} L ${width - padX} ${height} Z`,
      lastPoint: { x: width - padX, y: height - bottomPad },
      axisMax,
      axisMid: Math.round(axisMax / 2),
    };
  }

  const stepX =
    series.length > 1 ? (width - padX * 2) / (series.length - 1) : 0;

  const coords = series.map((point, index) => {
    const x =
      series.length > 1 ? Math.round(padX + index * stepX) : Math.round(width / 2);
    const ratio = axisMax > 0 ? point.users / axisMax : 0;
    const y = Math.round(height - bottomPad - ratio * usableHeight);
    return { x, y };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
    .join(" ");

  const first = coords[0];
  const last = coords[coords.length - 1];
  const areaPath = `${linePath} L ${last.x} ${height} L ${first.x} ${height} Z`;

  return {
    linePath,
    areaPath,
    lastPoint: last,
    axisMax,
    axisMid: Math.round(axisMax / 2),
  };
}

export function ActivityFunnelSection({
  weeklyActiveUsers,
  weeklyBadgeText = "+202 % en 12 semanas",
  funnelSteps,
}: ActivityFunnelSectionProps) {
  const maxFunnelCount = Math.max(funnelSteps[0]?.count || 1, 1);
  const { linePath, areaPath, lastPoint, axisMax, axisMid } =
    buildChartPoints(weeklyActiveUsers);

  const firstLabel = weeklyActiveUsers[0]?.week ?? "Inicio";
  const midLabel =
    weeklyActiveUsers[Math.floor(weeklyActiveUsers.length / 2)]?.week ?? "";
  const lastLabel =
    weeklyActiveUsers[weeklyActiveUsers.length - 1]?.week ?? "Actual";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Gráfica de actividad y registros */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#E4E3F1] bg-white p-6 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            Usuarios activos por periodo
          </h3>
          <span className="rounded-full bg-[#EEEDFC] px-2.5 py-0.5 text-xs font-semibold text-[#3730A3]">
            {weeklyBadgeText}
          </span>
        </div>

        <div className="relative mt-6 flex-1">
          <div className="flex h-44 flex-col justify-between text-xs text-[#8B8BA7]">
            <div className="flex items-center gap-2">
              <span className="w-10 text-right">
                {axisMax.toLocaleString("en-US")}
              </span>
              <div className="h-px flex-1 border-b border-dashed border-[#E4E3F1]" />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-10 text-right">
                {axisMid.toLocaleString("en-US")}
              </span>
              <div className="h-px flex-1 border-b border-dashed border-[#E4E3F1]" />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-10 text-right">0</span>
              <div className="h-px flex-1 border-b border-[#E4E3F1]" />
            </div>
          </div>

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

              <path d={areaPath} fill="url(#weeklyActiveGradient)" />

              <path
                d={linePath}
                fill="none"
                stroke="#3730A3"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <circle
                cx={lastPoint.x}
                cy={lastPoint.y}
                r="5"
                fill="#F59E0B"
                stroke="#3730A3"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        <div className="mt-3 flex justify-between pl-12 pr-2 text-xs text-[#8B8BA7]">
          <span>{firstLabel}</span>
          <span>{midLabel}</span>
          <span>{lastLabel}</span>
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
              const widthPercentage = Math.min(
                100,
                Math.round((step.count / maxFunnelCount) * 100),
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
