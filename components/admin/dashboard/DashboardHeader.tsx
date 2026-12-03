"use client";

import { useState } from "react";
import { ChevronDown, Download, Calendar } from "lucide-react";
import { mockDashboardData } from "./mockDashboard";

function escapeHtml(value: string | number): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getStatusBadgeStyle(status: string): string {
  if (status === "Activa") {
    return "background-color:#ECFDF5;color:#059669;font-weight:700;";
  }
  if (status === "Vencida") {
    return "background-color:#FEF3C7;color:#D97706;font-weight:700;";
  }
  return "background-color:#FEE2E2;color:#DC2626;font-weight:700;";
}

export function DashboardHeader() {
  const [selectedRange, setSelectedRange] = useState("Últimos 30 días");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const ranges = [
    "Últimos 7 días",
    "Últimos 30 días",
    "Este trimestre",
    "Este año",
  ];

  const handleExportReport = () => {
    const kpiRows = mockDashboardData.kpis
      .map(
        (kpi) => `
        <tr>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;color:#12122B;">${escapeHtml(kpi.title)}</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;font-weight:700;color:#12122B;text-align:right;">${escapeHtml(kpi.value)}</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;background-color:#ECFDF5;color:#059669;font-weight:600;">+${kpi.changePercentage}% ${escapeHtml(kpi.changePeriod)}</td>
        </tr>`
      )
      .join("");

    const funnelRows = mockDashboardData.studentFunnel
      .map(
        (step) => `
        <tr>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;color:#12122B;">${escapeHtml(step.label)}</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;font-weight:700;color:#12122B;text-align:right;">${step.count}</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;color:#3730A3;font-weight:600;text-align:right;">${step.percentage}%</td>
        </tr>`
      )
      .join("");

    const modalityRows = mockDashboardData.vacanciesByModality
      .map(
        (item) => `
        <tr>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;color:#12122B;">${escapeHtml(item.name)}</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;font-weight:700;color:#12122B;text-align:right;">${item.percentage}%</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;color:#4A4A68;">Modalidad</td>
        </tr>`
      )
      .join("");

    const sourceRows = mockDashboardData.vacanciesBySource
      .map(
        (source) => `
        <tr>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;color:#12122B;">${escapeHtml(source.name)}</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;font-weight:700;color:#12122B;text-align:right;">${source.percentage}%</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;color:#4A4A68;">Fuente</td>
        </tr>`
      )
      .join("");

    const vacancyRows = mockDashboardData.recentVacancies
      .map(
        (vacancy) => `
        <tr>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;font-weight:600;color:#12122B;">${escapeHtml(vacancy.title)}</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;color:#4A4A68;">${escapeHtml(vacancy.company)}</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;text-align:center;${getStatusBadgeStyle(vacancy.status)}">${escapeHtml(vacancy.status)}</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;text-align:right;color:#12122B;">${vacancy.candidatesCount}</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;color:#4A4A68;mso-number-format:'\\@';">${escapeHtml(vacancy.expirationDate)}</td>
        </tr>`
      )
      .join("");

    const moderationRows = mockDashboardData.moderationItems
      .map(
        (item) => `
        <tr>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;font-weight:600;color:#12122B;">${escapeHtml(item.type)}</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;color:#4A4A68;" colspan="2">${escapeHtml(item.detail)}</td>
        </tr>`
      )
      .join("");

    const auditRows = mockDashboardData.recentAudit
      .map(
        (item) => `
        <tr>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;font-weight:600;color:#12122B;">${escapeHtml(item.actor)}</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;color:#4A4A68;">${escapeHtml(item.action)}</td>
          <td style="border:1px solid #E4E3F1;padding:8px 12px;color:#4A4A68;mso-number-format:'\\@';">${escapeHtml(item.timestamp)}</td>
        </tr>`
      )
      .join("");

    const htmlDocument = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <style>
    body { font-family: Arial, sans-serif; color: #12122B; }
    table { border-collapse: collapse; }
  </style>
</head>
<body>
  <table>
    <colgroup>
      <col style="width:230px;" />
      <col style="width:210px;" />
      <col style="width:160px;" />
      <col style="width:120px;" />
      <col style="width:150px;" />
    </colgroup>
    <tr>
      <td colspan="5" style="background-color:#3730A3;color:#FFFFFF;font-size:16px;font-weight:700;padding:12px 14px;">
        Talented · Panel de Administración
      </td>
    </tr>
    <tr>
      <td colspan="5" style="background-color:#EEEDFC;color:#3730A3;font-size:12px;font-weight:600;padding:8px 14px;border-bottom:2px solid #3730A3;">
        Periodo del reporte: ${escapeHtml(selectedRange)}
      </td>
    </tr>
    <tr><td colspan="5" style="height:12px;"></td></tr>

    <tr>
      <td colspan="3" style="background-color:#12122B;color:#FFFFFF;font-weight:700;padding:8px 12px;">Indicadores clave (KPIs)</td>
    </tr>
    <tr>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:left;">Métrica</th>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:right;">Valor</th>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:left;">Variación</th>
    </tr>
    ${kpiRows}
    <tr><td colspan="5" style="height:12px;"></td></tr>

    <tr>
      <td colspan="3" style="background-color:#12122B;color:#FFFFFF;font-weight:700;padding:8px 12px;">Embudo del estudiante</td>
    </tr>
    <tr>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:left;">Etapa</th>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:right;">Estudiantes</th>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:right;">Conversión</th>
    </tr>
    ${funnelRows}
    <tr><td colspan="5" style="height:12px;"></td></tr>

    <tr>
      <td colspan="3" style="background-color:#12122B;color:#FFFFFF;font-weight:700;padding:8px 12px;">Distribución de vacantes</td>
    </tr>
    <tr>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:left;">Categoría</th>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:right;">Porcentaje</th>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:left;">Tipo</th>
    </tr>
    ${modalityRows}
    ${sourceRows}
    <tr><td colspan="5" style="height:12px;"></td></tr>

    <tr>
      <td colspan="5" style="background-color:#12122B;color:#FFFFFF;font-weight:700;padding:8px 12px;">Vacantes recientes</td>
    </tr>
    <tr>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:left;">Vacante</th>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:left;">Empresa</th>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:center;">Estado</th>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:right;">Candidatos</th>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:left;">Vence</th>
    </tr>
    ${vacancyRows}
    <tr><td colspan="5" style="height:12px;"></td></tr>

    <tr>
      <td colspan="3" style="background-color:#12122B;color:#FFFFFF;font-weight:700;padding:8px 12px;">Moderación pendiente</td>
    </tr>
    <tr>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:left;">Tipo</th>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:left;" colspan="2">Detalle</th>
    </tr>
    ${moderationRows}
    <tr><td colspan="5" style="height:12px;"></td></tr>

    <tr>
      <td colspan="3" style="background-color:#12122B;color:#FFFFFF;font-weight:700;padding:8px 12px;">Auditoría reciente</td>
    </tr>
    <tr>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:left;">Quién</th>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:left;">Acción</th>
      <th style="background-color:#EEEDFC;color:#3730A3;border:1px solid #E4E3F1;padding:8px 12px;text-align:left;">Cuándo</th>
    </tr>
    ${auditRows}
  </table>
</body>
</html>`.trim();

    const blob = new Blob(["\uFEFF" + htmlDocument], {
      type: "application/vnd.ms-excel;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "reporte-admin-talented.xls";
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
          onClick={handleExportReport}
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#3730A3] px-4 py-2 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#2F298D]"
        >
          <Download size={16} />
          <span>Exportar reporte</span>
        </button>
      </div>
    </header>
  );
}
