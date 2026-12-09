import { getStoredAccessToken } from "@/components/auth/authService";

export type Category = "review" | "vacancy";
export const categoryName = { review: "Reseñas", vacancy: "Vacantes vencidas" } as const;
export const actionLabel = {
  mantener: "Mantener reseña", pedir_aclaracion: "Pedir aclaración al usuario", eliminar: "Eliminar reseña",
  vigente: "Reactivar vacante", retirada: "Retirar vacante",
} as const;
export type Action = keyof typeof actionLabel;

export interface Case {
  id: string;
  category: Category;
  title: string;
  company: string | null;
  summary: string;
  evidence: string | null;
  date: string;
  reporter?: string | null;
  question?: string | null;
  answer?: string | null;
  clarifying?: boolean;
}

interface ReviewRow {
  id: string; empresa: string; motivo: string; comentario: string | null; creado_en: string;
  reportado_por: string | null; estado: string; aclaracion_pregunta: string | null; aclaracion_respuesta: string | null;
}
interface VacancyRow {
  id: string; titulo: string; empresa: string | null; fuente: string; resumen: string | null;
  vence_en: string | null; publicada_en: string;
}
export interface AuditEvent {
  id: number; creado_en: string; actor: string; accion: string; entidad_id: string; motivo: string | null;
}

export class ModerationError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

export function describeError(error: unknown) {
  return error instanceof ModerationError ? error : new ModerationError("No se pudo completar la consulta. Inténtalo de nuevo.", 0);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredAccessToken();
  if (!token) throw new ModerationError("Inicia sesión para abrir Moderación.", 401);
  const headers = new Headers({ Authorization: `Bearer ${token}` });
  if (init.body) headers.set("Content-Type", "application/json");
  const response = await fetch(`/admin/moderacion/moderacion-api/${path}`, { ...init, headers, cache: "no-store" });
  if (response.ok) return response.json();
  const error = await response.json().catch(() => null);
  const message = response.status === 401 ? "Tu sesión venció. Inicia sesión de nuevo."
    : response.status === 403 ? "Necesitas una cuenta administradora para abrir Moderación."
    : typeof error?.detail === "string" ? error.detail : "El servidor no pudo completar la operación.";
  throw new ModerationError(message, response.status);
}

export const pageSize = 5;
export async function loadCases(category: Category, page: number, signal: AbortSignal) {
  const query = `pagina=${page}&por_pagina=${pageSize}`;
  if (category === "review") {
    const { total, reportes } = await request<{ total: number; reportes: ReviewRow[] }>(`reportes?${query}`, { signal });
    const cases: Case[] = reportes.map(r => ({
      id: r.id, category, title: r.empresa, company: r.empresa, summary: r.motivo, evidence: r.comentario,
      date: r.creado_en, reporter: r.reportado_por, question: r.aclaracion_pregunta,
      answer: r.aclaracion_respuesta, clarifying: r.estado === "aclaracion_solicitada",
    }));
    return { total, cases };
  }
  const { total, vacantes } = await request<{ total: number; vacantes: VacancyRow[] }>(`vacantes?${query}`, { signal });
  const cases: Case[] = vacantes.map(v => ({
    id: v.id, category, title: v.titulo, company: v.empresa, summary: v.empresa || v.fuente,
    evidence: v.resumen, date: v.vence_en || v.publicada_en,
  }));
  return { total, cases };
}

export async function loadStats(signal: AbortSignal) {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  const total = async (path: string) => (await request<{ total: number }>(`${path}&por_pagina=1`, { signal })).total;
  const auditCount = (action: string) => total(`auditoria?entidad=resena&accion=moderacion_${action}&desde=${encodeURIComponent(monday.toISOString())}`);
  const [reviews, vacancies, clarifications, kept, removed] = await Promise.all([
    total("reportes?pagina=1"), total("vacantes?pagina=1"), total("reportes?estado=aclaracion_solicitada"),
    auditCount("mantener"), auditCount("eliminar"),
  ]);
  return { reviews, vacancies, clarifications, decisions: kept + removed };
}

export async function saveDecision(item: Case, action: Action, note: string) {
  if (item.category === "vacancy") {
    return request(`vacantes/${item.id}/estado`, {
      method: "PATCH", body: JSON.stringify({ estado: action, motivo: note }),
    });
  }
  return request(`reportes/${item.id}/decision`, {
    method: "POST", body: JSON.stringify({ accion: action, mensaje: note }),
  });
}

export function loadEvents(category: Category, page: number, signal: AbortSignal) {
  const filter = category === "review" ? "entidad=resena&accion=moderacion_" : "entidad=vacante&accion=admin_vacante_";
  return request<{ total: number; eventos: AuditEvent[] }>(`auditoria?${filter}&pagina=${page}&por_pagina=${pageSize}`, { signal });
}
