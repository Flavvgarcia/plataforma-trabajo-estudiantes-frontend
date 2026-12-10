"use client";

import { Download } from "lucide-react";
import type { DashboardData } from "./types";

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

interface DashboardHeaderProps {
  data: DashboardData;
}

export function DashboardHeader({
  data,
}: DashboardHeaderProps) {
  const handleExportCsv = () => {
    const rows: string[] = [];
    const addRow = (...cells: (string | number)[]) => {
      rows.push(cells.map(escapeCsvCell).join(","));
    };

    addRow("Reporte de administración - Talented");
    addRow("Periodo", "Últimos 30 días");
    rows.push("");

    addRow("Indicadores clave", "Valor", "Detalle");
    data.kpis.forEach((kpi) => {
      addRow(
        kpi.title,
        kpi.value,
        kpi.badgeText ?? `+${kpi.changePercentage}% ${kpi.changePeriod}`,
      );
    });
    rows.push("");

    addRow("Embudo del estudiante", "Cantidad", "Porcentaje");
    data.studentFunnel.forEach((step) => {
      addRow(step.label, step.count, `${step.percentage}%`);
    });
    rows.push("");

    addRow("Vacantes por modalidad", "Porcentaje");
    data.vacanciesByModality.forEach((item) => {
      addRow(item.name, `${item.percentage}%`);
    });
    rows.push("");

    addRow("Fuente de las vacantes", "Porcentaje");
    data.vacanciesBySource.forEach((source) => {
      addRow(source.name, `${source.percentage}%`);
    });
    rows.push("");

    addRow("Vacantes recientes", "Empresa", "Estado", "Candidatos", "Vence");
    data.recentVacancies.forEach((vacancy) => {
      addRow(
        vacancy.title,
        vacancy.company,
        vacancy.status,
        vacancy.candidatesCount,
        vacancy.expirationDate,
      );
    });
    rows.push("");

    addRow("Moderación pendiente", "Detalle");
    data.moderationItems.forEach((item) => {
      addRow(item.type, item.detail);
    });
    rows.push("");

    addRow("Auditoría reciente", "Acción", "Fecha");
    data.recentAudit.forEach((item) => {
      addRow(item.actor, item.action, item.timestamp);
    });

    const csvContent = "\uFEFF" + rows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "reporte-admin-talented.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#12122B] sm:text-[28px] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
          Panel de administración
        </h1>
        <p className="mt-0.5 text-sm text-[#6B7280]">
          Resumen de los últimos 30 días
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleExportCsv}
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#3730A3] px-4 py-2 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#2F298D]"
        >
          <Download size={16} />
          <span>Exportar reporte</span>
        </button>
      </div>
    </header>
  );
}
