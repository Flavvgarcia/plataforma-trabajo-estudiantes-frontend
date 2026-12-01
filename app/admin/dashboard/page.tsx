"use client";

import { useState } from "react";
import { AdminSidebar } from "@/components/admin/dashboard/AdminSidebar";
import { DashboardHeader } from "@/components/admin/dashboard/DashboardHeader";
import { KpiCards } from "@/components/admin/dashboard/KpiCards";
import { ActivityFunnelSection } from "@/components/admin/dashboard/ActivityFunnelSection";
import { DistributionSection } from "@/components/admin/dashboard/DistributionSection";
import { AttentionSection } from "@/components/admin/dashboard/AttentionSection";
import { mockDashboardData } from "@/components/admin/dashboard/mockDashboard";

export default function AdminDashboardPage() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F7F6FC] text-[#12122B]">
      <AdminSidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        />

        <main className="flex-1 space-y-6 p-6 sm:p-8">
          <section aria-labelledby="kpis-title">
            <h2 id="kpis-title" className="sr-only">
              Indicadores clave de rendimiento
            </h2>
            <KpiCards metrics={mockDashboardData.kpis} />
          </section>

          <ActivityFunnelSection
            funnelSteps={mockDashboardData.studentFunnel}
          />

          <DistributionSection
            modalities={mockDashboardData.vacanciesByModality}
            sources={mockDashboardData.vacanciesBySource}
          />

          <AttentionSection
            items={mockDashboardData.attentionItems}
          />
        </main>
      </div>
    </div>
  );
}
