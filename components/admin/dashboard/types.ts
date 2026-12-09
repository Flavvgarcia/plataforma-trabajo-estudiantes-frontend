export type SeverityLevel = "danger" | "warning" | "info";

export type VacancyStatus =
  | "Activa"
  | "Vencida"
  | "Reportada"
  | "Pausada"
  | "Retirada";

export interface KpiMetric {
  id: string;
  title: string;
  value: string;
  changePercentage: number;
  changePeriod: string;
  badgeText?: string;
  trend: "up" | "down";
  sparkline: number[];
}

export interface WeeklyActiveUsers {
  week: string;
  users: number;
}

export interface StudentFunnelStep {
  label: string;
  count: number;
  percentage: number;
}

export interface VacancyModality {
  name: string;
  percentage: number;
  color: string;
}

export interface VacancySource {
  name: string;
  percentage: number;
}

export interface AttentionItem {
  id: string;
  count: number;
  title: string;
  description: string;
  actionText: string;
  actionHref: string;
  severity: SeverityLevel;
}

export interface RecentVacancy {
  id: string;
  title: string;
  company: string;
  status: VacancyStatus;
  candidatesCount: number;
  expirationDate: string;
}

export interface ModerationItem {
  id: string;
  type: string;
  detail: string;
  actionText: string;
}

export interface AuditItem {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
}

export interface DashboardData {
  kpis: KpiMetric[];
  weeklyBadgeText?: string;
  weeklyActiveUsers: WeeklyActiveUsers[];
  studentFunnel: StudentFunnelStep[];
  vacanciesByModality: VacancyModality[];
  vacanciesBySource: VacancySource[];
  attentionItems: AttentionItem[];
  recentVacancies: RecentVacancy[];
  moderationItems: ModerationItem[];
  recentAudit: AuditItem[];
}
