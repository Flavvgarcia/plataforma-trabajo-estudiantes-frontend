import { apiFetch, apiJson } from "@/lib/api";

export type EstadoPostulacion = "enviada" | "retirada";

export interface Postulacion {
  estado: EstadoPostulacion;
  creada_en: string;
  actualizada_en: string;
}

export interface InvitacionVacante {
  id: string;
  mensaje: string | null;
  creada_en: string;
  vista_en: string | null;
  empresa: string;
}

export interface EstadoPostulacionVacante {
  postulacion: Postulacion | null;
  invitacion: InvitacionVacante | null;
}

export interface PostulacionItem extends Postulacion {
  vacante_id: string;
  titulo: string;
  empresa: string;
  estado_vacante: "vigente" | "vencida" | "retirada";
  modalidad: string;
  ciudad: string | null;
  vence_en: string | null;
  porcentaje: number | null;
}

export interface InvitacionItem {
  id: string;
  mensaje: string | null;
  creada_en: string;
  vista_en: string | null;
  vacante_id: string;
  titulo: string;
  empresa: string;
  estado_vacante: "vigente" | "vencida" | "retirada";
  postulado: boolean;
}

export const verPostulacion = (vacanteId: string) =>
  apiJson<EstadoPostulacionVacante>(`/vacantes/${vacanteId}/postulacion`, {}, "No se pudo consultar tu postulación.");

/** Registra la postulación. `keepalive` deja que termine aunque el navegador cambie de pestaña al abrir la oferta. */
export const postularme = (vacanteId: string) =>
  apiJson<Postulacion>(`/vacantes/${vacanteId}/postulacion`, { method: "POST", keepalive: true }, "No se pudo registrar tu postulación.");

export const retirarPostulacion = (vacanteId: string) =>
  apiJson<Postulacion>(`/vacantes/${vacanteId}/postulacion`, { method: "DELETE" }, "No se pudo retirar tu postulación.");

export const listarPostulaciones = () => apiJson<PostulacionItem[]>("/postulaciones", {}, "No se pudieron cargar tus postulaciones.");

export const listarInvitaciones = () => apiJson<InvitacionItem[]>("/invitaciones", {}, "No se pudieron cargar tus invitaciones.");

/** Marca la invitación como vista; si falla no pasa nada (solo apaga el aviso de «nueva»). */
export function marcarInvitacionVista(id: string): void {
  void apiFetch(`/invitaciones/${id}/vista`, { method: "PUT" }).catch(() => undefined);
}

export function fechaCorta(iso: string): string {
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime()) ? "" : fecha.toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });
}
