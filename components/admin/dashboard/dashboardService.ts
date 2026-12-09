import { getStoredAccessToken } from "@/components/auth/authService";
import { mockDashboardData } from "./mockDashboard";
import type {
  DashboardData,
  RecentVacancy,
  VacancyModality,
  VacancySource,
  VacancyStatus,
} from "./types";

const API_BASE = "/admin/dashboard/dashboard-api";
const FALLBACK_TOKEN_KEY = "talented.token";

interface BackendMetricas {
  usuarios: {
    por_rol: Record<string, number>;
    por_estado: Record<string, number>;
    nuevos_30_dias: number;
    activos_7_dias: number;
    registros_por_dia: Array<{ dia: string; registros: number }>;
  };
  empresas: Record<string, number>;
  vacantes: {
    por_estado: Record<string, number>;
    por_fuente: Record<string, number>;
    por_tipo: Record<string, number>;
  };
  perfiles: {
    estudiantes: number;
    con_cv: number;
    datos_revisados: number;
    cv_procesados: Record<string, number>;
    cv_adaptados: Record<string, number>;
  };
  coincidencias: {
    calculadas: number;
    promedio: number | null;
    brechas_abiertas: number;
    brechas_disputadas: number;
  };
  aprendizaje: {
    cursos_activos: number;
    insignias_emitidas: number;
    insignias_30_dias: number;
  };
  reputacion: {
    resenas: Record<string, number>;
    reportes_pendientes: number;
  };
}

interface BackendVacante {
  id: string;
  titulo: string;
  empresa: string | null;
  fuente: string | null;
  modalidad: string;
  estado: string;
  vence_en: string | null;
  coincidencias_calculadas?: number;
}

interface BackendVacantesResponse {
  vacantes: BackendVacante[];
}

interface BackendReporte {
  id: string;
  estado: string;
  motivo: string | null;
  empresa: string | null;
  comentario: string | null;
}

interface BackendReportesResponse {
  reportes: BackendReporte[];
}

interface BackendAuditEvent {
  id: number;
  creado_en: string;
  accion: string;
  entidad: string;
  actor: string;
}

interface BackendAuditResponse {
  eventos: BackendAuditEvent[];
}

export interface FetchDashboardResult {
  source: "api" | "fallback";
  data: DashboardData;
}

const shortDateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "2-digit",
  month: "short",
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return (
      getStoredAccessToken() ?? window.localStorage.getItem(FALLBACK_TOKEN_KEY)
    );
  } catch {
    return null;
  }
}

function sumValues(record: Record<string, number> | undefined): number {
  if (!record) return 0;
  return Object.values(record).reduce((acc, val) => acc + (Number(val) || 0), 0);
}

function mapVacancyStatus(estado: string): VacancyStatus {
  switch (estado) {
    case "vigente":
      return "Activa";
    case "vencida":
      return "Vencida";
    case "pausada":
      return "Pausada";
    case "retirada":
      return "Retirada";
    default:
      return "Activa";
  }
}

function formatShortDate(iso: string | null): string {
  if (!iso) return "Sin fecha";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "Sin fecha";
  return shortDateFormatter.format(parsed);
}

function formatDateTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return dateTimeFormatter.format(parsed);
}

function buildSparkline(values: number[]): number[] {
  const slice = values.slice(-7);
  if (slice.length === 0) return [20, 20, 20, 20, 20, 20, 20];
  const max = Math.max(...slice, 1);
  return slice.map((v) => Math.max(15, Math.round((v / max) * 100)));
}

function buildModalities(vacantes: BackendVacante[]): VacancyModality[] {
  const vigentes = vacantes.filter((v) => v.estado === "vigente");
  const base = vigentes.length > 0 ? vigentes : vacantes;
  const counts = { hibrido: 0, remoto: 0, presencial: 0 };

  for (const v of base) {
    if (v.modalidad === "hibrido") counts.hibrido += 1;
    else if (v.modalidad === "remoto") counts.remoto += 1;
    else if (v.modalidad === "presencial") counts.presencial += 1;
  }

  const total = counts.hibrido + counts.remoto + counts.presencial;
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  return [
    { name: "Híbrido", percentage: pct(counts.hibrido), color: "#3730A3" },
    { name: "Remoto", percentage: pct(counts.remoto), color: "#6366F1" },
    {
      name: "Presencial",
      percentage: pct(counts.presencial),
      color: "#F59E0B",
    },
  ];
}

function buildSources(porFuente: Record<string, number>): VacancySource[] {
  const entries = Object.entries(porFuente);
  if (entries.length === 0) {
    return [{ name: "Sin vacantes registradas", percentage: 0 }];
  }
  const total = sumValues(porFuente);
  return entries
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({
      name: name === "Talented" ? "Publicadas en Talented" : name,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    }));
}

async function fetchJson<T>(path: string, token: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}/${path}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchDashboardData(): Promise<FetchDashboardResult> {
  const token = getToken();
  if (!token) {
    return { source: "fallback", data: mockDashboardData };
  }

  const [metricas, vacantesRes, reportesRes, auditoriaRes] = await Promise.all([
    fetchJson<BackendMetricas>("metricas", token),
    fetchJson<BackendVacantesResponse>("vacantes?por_pagina=25", token),
    fetchJson<BackendReportesResponse>("moderacion/reportes?por_pagina=3", token),
    fetchJson<BackendAuditResponse>("auditoria?por_pagina=3", token),
  ]);

  if (!metricas) {
    return { source: "fallback", data: mockDashboardData };
  }

  const usuariosActivos = metricas.usuarios.por_estado.activo ?? 0;
  const vacantesVigentes = metricas.vacantes.por_estado.vigente ?? 0;
  const vacantesVencidas = metricas.vacantes.por_estado.vencida ?? 0;
  const cvsAnalizados =
    sumValues(metricas.perfiles.cv_procesados) || metricas.perfiles.con_cv;
  const insigniasEmitidas = metricas.aprendizaje.insignias_emitidas ?? 0;

  const dailySeries = metricas.usuarios.registros_por_dia ?? [];
  const sparklineRegistros = buildSparkline(
    dailySeries.map((d) => d.registros),
  );

  const weeklyActiveUsers =
    dailySeries.length > 0
      ? dailySeries.slice(-12).map((d) => ({
          week: formatShortDate(d.dia),
          users: d.registros,
        }))
      : mockDashboardData.weeklyActiveUsers;

  const totalEstudiantes =
    metricas.usuarios.por_rol.estudiante ?? metricas.perfiles.estudiantes;
  const maxFunnel = Math.max(totalEstudiantes, 1);
  const pctFunnel = (n: number) =>
    Math.min(100, Math.round((n / maxFunnel) * 1000) / 10);

  const studentFunnel = [
    {
      label: "Se registraron",
      count: totalEstudiantes,
      percentage: totalEstudiantes > 0 ? 100 : 0,
    },
    {
      label: "Subieron su CV",
      count: metricas.perfiles.con_cv,
      percentage: pctFunnel(metricas.perfiles.con_cv),
    },
    {
      label: "Revisaron perfil",
      count: metricas.perfiles.datos_revisados,
      percentage: pctFunnel(metricas.perfiles.datos_revisados),
    },
    {
      label: "Con coincidencias",
      count: metricas.coincidencias.calculadas,
      percentage: pctFunnel(metricas.coincidencias.calculadas),
    },
    {
      label: "Obtuvieron insignia",
      count: insigniasEmitidas,
      percentage: pctFunnel(insigniasEmitidas),
    },
  ];

  const backendVacantes = vacantesRes?.vacantes ?? [];
  const recentVacancies: RecentVacancy[] = backendVacantes
    .slice(0, 4)
    .map((v) => ({
      id: v.id,
      title: v.titulo,
      company: v.empresa ?? v.fuente ?? "Talented",
      status: mapVacancyStatus(v.estado),
      candidatesCount: v.coincidencias_calculadas ?? 0,
      expirationDate: formatShortDate(v.vence_en),
    }));

  const moderationItems = (reportesRes?.reportes ?? [])
    .slice(0, 3)
    .map((r) => ({
      id: r.id,
      type:
        r.estado === "aclaracion_solicitada"
          ? "Aclaración pendiente"
          : "Reseña reportada",
      detail: r.motivo?.trim() || r.empresa || "Reporte en revisión",
      actionText: "Revisar",
    }));

  const recentAudit = (auditoriaRes?.eventos ?? []).slice(0, 3).map((ev) => ({
    id: String(ev.id),
    actor: ev.actor.includes("@") ? ev.actor.split("@")[0] : ev.actor,
    action: `${ev.accion.replace(/_/g, " ")} (${ev.entidad})`,
    timestamp: formatDateTime(ev.creado_en),
  }));

  const data: DashboardData = {
    kpis: [
      {
        id: "usuarios-activos",
        title: "Usuarios activos",
        value: usuariosActivos.toLocaleString("en-US"),
        changePercentage: metricas.usuarios.nuevos_30_dias,
        changePeriod: "nuevos en 30 días",
        badgeText: `${metricas.usuarios.nuevos_30_dias} nuevos (30 días)`,
        trend: "up",
        sparkline: sparklineRegistros,
      },
      {
        id: "vacantes-activas",
        title: "Vacantes activas",
        value: vacantesVigentes.toLocaleString("en-US"),
        changePercentage: sumValues(metricas.vacantes.por_estado),
        changePeriod: "totales",
        badgeText: `${sumValues(metricas.vacantes.por_estado)} registradas`,
        trend: "up",
        sparkline: [30, 45, 55, 50, 70, 65, 85],
      },
      {
        id: "cvs-analizados",
        title: "CVs analizados",
        value: cvsAnalizados.toLocaleString("en-US"),
        changePercentage: metricas.perfiles.datos_revisados,
        changePeriod: "revisados",
        badgeText: `${metricas.perfiles.datos_revisados} perfiles revisados`,
        trend: "up",
        sparkline: [20, 35, 45, 60, 55, 80, 95],
      },
      {
        id: "insignias-emitidas",
        title: "Insignias emitidas",
        value: insigniasEmitidas.toLocaleString("en-US"),
        changePercentage: metricas.aprendizaje.insignias_30_dias,
        changePeriod: "en 30 días",
        badgeText: `${metricas.aprendizaje.insignias_30_dias} últimos 30 días`,
        trend: "up",
        sparkline: [15, 30, 40, 50, 65, 80, 100],
      },
    ],
    weeklyBadgeText: `${metricas.usuarios.nuevos_30_dias} nuevos (30 días)`,
    weeklyActiveUsers,
    studentFunnel,
    vacanciesByModality: buildModalities(backendVacantes),
    vacanciesBySource: buildSources(metricas.vacantes.por_fuente),
    attentionItems: [
      {
        id: "resenas",
        count: metricas.reputacion.reportes_pendientes ?? 0,
        title: "Reseñas reportadas",
        description: "Comentarios marcados por usuarios.",
        actionText: "Revisar",
        actionHref: "/admin/moderacion",
        severity: "danger",
      },
      {
        id: "errores-ia",
        count: metricas.coincidencias.brechas_disputadas ?? 0,
        title: "Brechas disputadas",
        description: "Gaps o coincidencias marcadas.",
        actionText: "Revisar",
        actionHref: "/admin/moderacion",
        severity: "warning",
      },
      {
        id: "vacantes-vencidas",
        count: vacantesVencidas,
        title: "Vacantes vencidas",
        description: "Ya pasaron su fecha de cierre.",
        actionText: "Ver vacantes",
        actionHref: "/admin/detalle-vacante",
        severity: "info",
      },
    ],
    recentVacancies,
    moderationItems,
    recentAudit,
  };

  return { source: "api", data };
}
