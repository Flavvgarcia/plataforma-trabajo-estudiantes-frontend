import { ArrowUpRight } from "lucide-react";
import { KpiMetric } from "./types";

interface KpiCardsProps {
  metrics: KpiMetric[];
}

export function KpiCards({ metrics }: KpiCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => (
        <div
          key={metric.id}
          className="flex flex-col justify-between rounded-2xl border border-[#E4E3F1] bg-white p-5 shadow-2xs transition-shadow hover:shadow-xs"
        >
          <div>
            <p className="text-sm font-medium text-[#6B7280]">
              {metric.title}
            </p>

            <div className="mt-2.5 flex items-end justify-between">
              <span className="text-3xl font-bold tracking-tight text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
                {metric.value}
              </span>

              {metric.sparkline.length > 1 ? (
              <div className="flex h-8 items-end gap-1" aria-hidden="true">
                {metric.sparkline.map((heightPercent, idx) => (
                  <div
                    key={idx}
                    style={{ height: `${heightPercent}%` }}
                    className="w-1.5 rounded-t-xs bg-[#3730A3]"
                  />
                ))}
              </div>
              ) : null}
            </div>
          </div>

          <div className="mt-4 flex items-center">
            <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold text-[#059669]">
              <ArrowUpRight size={13} strokeWidth={2.5} />
              <span>
                {metric.badgeText ??
                  `${metric.changePercentage} % ${metric.changePeriod}`}
              </span>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
