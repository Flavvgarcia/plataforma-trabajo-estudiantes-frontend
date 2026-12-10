"use client";

import { useEffect, useState } from "react";
import { ActivityFunnelSection } from "./ActivityFunnelSection";
import { AttentionSection } from "./AttentionSection";
import { DashboardHeader } from "./DashboardHeader";
import { fetchDashboardData } from "./dashboardService";
import { DistributionSection } from "./DistributionSection";
import { KpiCards } from "./KpiCards";
import { ModerationAuditSection } from "./ModerationAuditSection";
import { RecentVacanciesTable } from "./RecentVacanciesTable";
import type { DashboardData } from "./types";

export function AdminDashboardView() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let active = true;
    fetchDashboardData()
      .then((result) => {
        if (!active) return;
        setData(result);
        setError(null);
      })
      .catch((e: unknown) => {
        if (active) setError(e instanceof Error ? e.message : "No se pudo cargar el panel.");
      });
    return () => {
      active = false;
    };
  }, [intento]);

  if (error) {
    return (
      <div role="alert" className="rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-6 text-sm text-[#7A271A]">
        <p className="font-semibold">{error}</p>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setIntento((n) => n + 1);
          }}
          className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-[#3730A3] px-4 font-semibold text-white"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-[#E4E3F1]" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-[#12122B]">
      <DashboardHeader data={data} />

      <section aria-labelledby="kpis-title">
        <h2 id="kpis-title" className="sr-only">
          Indicadores clave de rendimiento
        </h2>
        <KpiCards metrics={data.kpis} />
      </section>

      <ActivityFunnelSection
        weeklyActiveUsers={data.weeklyActiveUsers}
        weeklyBadgeText={data.weeklyBadgeText}
        funnelSteps={data.studentFunnel}
      />

      <DistributionSection
        modalities={data.vacanciesByModality}
        sources={data.vacanciesBySource}
      />

      <AttentionSection items={data.attentionItems} />

      <RecentVacanciesTable vacancies={data.recentVacancies} />

      <ModerationAuditSection
        moderationItems={data.moderationItems}
        auditItems={data.recentAudit}
      />
    </div>
  );
}
