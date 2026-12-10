import { apiJson, cuerpoJson } from "@/lib/api";

export type EstadoAdminVacante = "vigente" | "pausada" | "vencida" | "retirada";

export interface AdminVacanteResumen {
  id: string;
  titulo: string;
  empresa: string;
  fuente: string;
  ciudad: string;
  estadoMx: string;
  modalidad: "remoto" | "hibrido" | "presencial";
  tipo: "residencia" | "practicas" | "primer_empleo";
  estado: EstadoAdminVacante;
  publicadaEn: string;
  venceEn: string | null;
  coincidencias: number;
}

export interface AdminVacanteDetalle extends AdminVacanteResumen {
  descripcion: string;
  enlaceAplicar: string;
  empresaVerificada: boolean;
  publicadaPor: string | null;
  habilidades: Array<{ id: string; nombre: string; obligatoria: boolean }>;
}

export interface CandidatoAdmin {
  usuarioId: string;
  nombre: string;
  correo: string;
  carrera: string | null;
  institucion: string | null;
  porcentaje: number;
  brechas: number;
  insignias: number;
}

export interface EventoHistorial {
  id: number;
  actor: string;
  accion: string;
  motivo: string | null;
  creadoEn: string;
}

interface VacanteApi {
  id: string;
  titulo: string;
  resumen: string | null;
  descripcion?: string | null;
  enlace_aplicar?: string;
  estado_mx: string | null;
  ciudad: string | null;
  modalidad: AdminVacanteResumen["modalidad"];
  tipo: AdminVacanteResumen["tipo"];
  estado: EstadoAdminVacante;
  publicada_en: string;
  vence_en: string | null;
  empresa: string | null;
  fuente: string;
  empresa_verificada?: boolean | null;
  publicada_por?: string | null;
  coincidencias_calculadas?: number;
  habilidades?: Array<{ id: string; nombre: string; obligatoria: boolean }>;
}

function resumen(raw: VacanteApi): AdminVacanteResumen {
  return {
    id: raw.id,
    titulo: raw.titulo,
    empresa: raw.empresa ?? raw.fuente,
    fuente: raw.fuente,
    ciudad: raw.ciudad ?? "",
    estadoMx: raw.estado_mx ?? "",
    modalidad: raw.modalidad,
    tipo: raw.tipo,
    estado: raw.estado,
    publicadaEn: raw.publicada_en,
    venceEn: raw.vence_en,
    coincidencias: raw.coincidencias_calculadas ?? 0,
  };
}

export const POR_PAGINA = 20;

export async function listarAdminVacantes(
  filtros: { estado?: EstadoAdminVacante; q?: string },
  pagina: number,
  signal?: AbortSignal
): Promise<{ vacantes: AdminVacanteResumen[]; total: number }> {
  const params = new URLSearchParams({ pagina: String(pagina), por_pagina: String(POR_PAGINA) });
  if (filtros.estado) params.set("estado", filtros.estado);
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  const data = await apiJson<{ total: number; vacantes: VacanteApi[] }>(
    `/admin/vacantes?${params}`,
    { signal },
    "No se pudieron cargar las vacantes."
  );
  return { vacantes: data.vacantes.map(resumen), total: data.total };
}

export async function obtenerAdminVacanteDetalle(id: string): Promise<AdminVacanteDetalle> {
  const raw = await apiJson<VacanteApi>(`/admin/vacantes/${encodeURIComponent(id)}`, {}, "No se pudo cargar la vacante.");
  return {
    ...resumen(raw),
    descripcion: raw.descripcion ?? raw.resumen ?? "",
    enlaceAplicar: raw.enlace_aplicar ?? "",
    empresaVerificada: Boolean(raw.empresa_verificada),
    publicadaPor: raw.publicada_por ?? null,
    habilidades: raw.habilidades ?? [],
  };
}

export async function cambiarEstadoAdminVacante(
  id: string,
  estado: EstadoAdminVacante,
  motivo: string
): Promise<void> {
  await apiJson(
    `/admin/vacantes/${encodeURIComponent(id)}/estado`,
    cuerpoJson({ estado, motivo: motivo.trim() }, "PATCH"),
    "No se pudo cambiar el estado."
  );
}

/** Borra la vacante y sus coincidencias (definitivo). */
export async function eliminarAdminVacante(id: string, motivo: string): Promise<void> {
  await apiJson(
    `/admin/vacantes/${encodeURIComponent(id)}`,
    cuerpoJson({ motivo: motivo.trim() }, "DELETE"),
    "No se pudo eliminar la vacante."
  );
}

export async function candidatosDeVacante(id: string): Promise<CandidatoAdmin[]> {
  const data = await apiJson<
    Array<{
      usuario_id: string;
      nombre: string | null;
      correo: string;
      carrera: string | null;
      institucion: string | null;
      porcentaje: number;
      brechas: number;
      insignias: number;
    }>
  >(`/admin/vacantes/${encodeURIComponent(id)}/candidatos?limite=20`, {}, "No se pudieron cargar los candidatos.");
  return data.map((c) => ({
    usuarioId: c.usuario_id,
    nombre: c.nombre?.trim() || c.correo,
    correo: c.correo,
    carrera: c.carrera,
    institucion: c.institucion,
    porcentaje: Math.round(c.porcentaje),
    brechas: c.brechas,
    insignias: c.insignias,
  }));
}

export async function historialDeVacante(id: string): Promise<EventoHistorial[]> {
  const data = await apiJson<{
    eventos: Array<{ id: number; actor: string; accion: string; motivo: string | null; creado_en: string }>;
  }>(`/admin/auditoria?entidad=vacante&entidad_id=${encodeURIComponent(id)}&por_pagina=20`);
  return data.eventos.map((e) => ({
    id: e.id,
    actor: e.actor,
    accion: e.accion,
    motivo: e.motivo,
    creadoEn: e.creado_en,
  }));
}

export async function conteoPorEstado(): Promise<Record<string, number>> {
  const data = await apiJson<{ vacantes: { por_estado: Record<string, number> } }>("/admin/metricas");
  return data.vacantes.por_estado;
}
