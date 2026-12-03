import type { Metadata } from "next";
import { DashboardHeader } from "@/components/admin/dashboard/DashboardHeader";
import { KpiCards } from "@/components/admin/dashboard/KpiCards";
import { ActivityFunnelSection } from "@/components/admin/dashboard/ActivityFunnelSection";
import { DistributionSection } from "@/components/admin/dashboard/DistributionSection";
import { AttentionSection } from "@/components/admin/dashboard/AttentionSection";
import { RecentVacanciesTable } from "@/components/admin/dashboard/RecentVacanciesTable";
import { ModerationAuditSection } from "@/components/admin/dashboard/ModerationAuditSection";
import { mockDashboardData } from "@/components/admin/dashboard/mockDashboard";

export const metadata: Metadata = {
  title: "Resumen · Administración · Talented",
};

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6 text-[#12122B]">
      <DashboardHeader />

      <section aria-labelledby="kpis-title">
        <h2 id="kpis-title" className="sr-only">
          Indicadores clave de rendimiento
        </h2>
        <KpiCards metrics={mockDashboardData.kpis} />
      </section>

      <ActivityFunnelSection funnelSteps={mockDashboardData.studentFunnel} />

      <DistributionSection
        modalities={mockDashboardData.vacanciesByModality}
        sources={mockDashboardData.vacanciesBySource}
      />

      <AttentionSection items={mockDashboardData.attentionItems} />

      <RecentVacanciesTable vacancies={mockDashboardData.recentVacancies} />

      <ModerationAuditSection
        moderationItems={mockDashboardData.moderationItems}
        auditItems={mockDashboardData.recentAudit}
      />
    </div>
  );
}
