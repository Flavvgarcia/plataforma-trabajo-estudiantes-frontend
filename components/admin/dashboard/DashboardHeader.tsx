"use client";

import { useState } from "react";
import { ChevronDown, Download, Calendar } from "lucide-react";
import { mockDashboardData } from "./mockDashboard";
import type { DashboardData } from "./types";

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

interface DashboardHeaderProps {
  data?: DashboardData;
}

export function DashboardHeader({
  data = mockDashboardData,
}: DashboardHeaderProps) {
  const [selectedRange, setSelectedRange] = useState("Últimos 30 días");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const ranges = [
    "Últimos 7 días",
    "Últimos 30 días",
    "Este trimestre",
    "Este año",
  ];

  const handleExportCsv = () => {
    const rows: string[] = [];
    const addRow = (...cells: (string | number)[]) => {
      rows.push(cells.map(escapeCsvCell).join(","));
    };

    addRow("Reporte de administración - Talented");
    addRow("Periodo", selectedRange);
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
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#E4E3F1] bg-white px-3.5 py-2 text-sm font-medium text-[#12122B] shadow-2xs hover:bg-[#F7F6FC]"
          >
            <Calendar size={16} className="text-[#6B7280]" />
            <span>{selectedRange}</span>
            <ChevronDown size={15} className="text-[#6B7280]" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 z-20 mt-1.5 w-44 rounded-xl border border-[#E4E3F1] bg-white py-1 shadow-lg">
              {ranges.map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => {
                    setSelectedRange(range);
                    setDropdownOpen(false);
                  }}
                  className={`flex w-full cursor-pointer px-4 py-2 text-left text-sm ${
                    range === selectedRange
                      ? "bg-[#EEEDFC] font-semibold text-[#3730A3]"
                      : "text-[#12122B] hover:bg-[#F7F6FC]"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          )}
        </div>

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
