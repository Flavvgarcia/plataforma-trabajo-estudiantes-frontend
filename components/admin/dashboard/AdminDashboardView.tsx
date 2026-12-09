"use client";

import { useEffect, useState } from "react";
import { ActivityFunnelSection } from "./ActivityFunnelSection";
import { AttentionSection } from "./AttentionSection";
import { DashboardHeader } from "./DashboardHeader";
import { fetchDashboardData } from "./dashboardService";
import { DistributionSection } from "./DistributionSection";
import { KpiCards } from "./KpiCards";
import { mockDashboardData } from "./mockDashboard";
import { ModerationAuditSection } from "./ModerationAuditSection";
import { RecentVacanciesTable } from "./RecentVacanciesTable";
import type { DashboardData } from "./types";

export function AdminDashboardView() {
  const [data, setData] = useState<DashboardData>(mockDashboardData);

  useEffect(() => {
    let active = true;

    fetchDashboardData().then((result) => {
      if (!active) return;
      setData(result.data);
    });

    return () => {
      active = false;
    };
  }, []);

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
