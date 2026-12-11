import { apiJson, cuerpoJson } from "@/lib/api";

export type EstadoSeguimiento = "nuevo" | "guardado" | "descartado";

export interface Candidato {
  estudianteId: string;
  nombre: string;
  carrera: string | null;
  institucion: string | null;
  semestre: number | null;
  esEgresado: boolean | null;
  vacanteId: string;
  vacante: string;
  porcentaje: number;
  explicacion: string | null;
  brechas: number;
  insignias: number | null;
  comparteBigFive: boolean;
  seguimiento: EstadoSeguimiento;
  /** Fecha en que se postuló desde Talented (null si no se ha postulado). */
  postuladoEn: string | null;
  invitadoEn: string | null;
  aceptaContacto: boolean;
}

export interface ListaCandidatos {
  total: number;
  candidatos: Candidato[];
  conteo: Record<EstadoSeguimiento, number>;
}

export interface PerfilCandidato {
  estudianteId: string;
  nombre: string;
  resumen: string | null;
  datosAcademicos: { institucion: string | null; carrera: string | null; semestre: number | null; es_egresado: boolean } | null;
  estudios: Array<{ id: string; institucion: string; titulo: string | null; fecha_inicio: string | null; fecha_fin: string | null; en_curso: boolean }> | null;
  experiencias: Array<{ id: string; organizacion: string; puesto: string | null; tipo: string | null; descripcion: string | null; fecha_inicio: string | null; fecha_fin: string | null }> | null;
  habilidades: Array<{ nombre: string; nivel_texto: string | null }> | null;
  idiomas: Array<{ nombre: string; nivel_texto: string | null }> | null;
  insignias: Array<{ habilidad: string; curso: string | null; resultado: number; emitida_en: string; codigo_verificacion: string }> | null;
  bigFive: Array<{ rasgo: string; nivel: "bajo" | "medio" | "alto" }> | null;
  vacanteId: string;
  vacante: string;
  coincidencia: { porcentaje: number; explicacion: string | null; cumplidas: string[]; brechas: Array<{ nombre: string; obligatoria: boolean }> };
  seguimiento: EstadoSeguimiento;
  /** Solo si el estudiante aceptó que las empresas lo contacten. */
  aceptaContacto: boolean;
  correo: string | null;
  postulacion: { estado: "enviada" | "retirada"; creada_en: string; actualizada_en: string } | null;
  invitacion: { creada_en: string; vista_en: string | null } | null;
}

interface CandidatoApi {
  estudiante_id: string;
  nombre: string | null;
  carrera: string | null;
  institucion: string | null;
  semestre: number | null;
  es_egresado: boolean | null;
  vacante_id: string;
  vacante: string;
  porcentaje: number;
  explicacion: string | null;
  brechas: number;
  insignias: number | null;
  comparte_big_five: boolean;
  seguimiento: EstadoSeguimiento;
  postulado_en: string | null;
  invitado_en: string | null;
  acepta_contacto: boolean;
}

export async function listarCandidatos(
  filtros: { vacanteId?: string; estado?: EstadoSeguimiento; minimo?: number } = {},
  signal?: AbortSignal
): Promise<ListaCandidatos> {
  const params = new URLSearchParams({ limite: "300" });
  if (filtros.vacanteId) params.set("vacante_id", filtros.vacanteId);
  if (filtros.estado) params.set("estado", filtros.estado);
  if (filtros.minimo) params.set("minimo", String(filtros.minimo));
  const d = await apiJson<{ total: number; candidatos: CandidatoApi[]; conteo: Record<EstadoSeguimiento, number> }>(
    `/empresa/candidatos?${params}`,
    { signal },
    "No se pudieron cargar los candidatos."
  );
  return {
    total: d.total,
    conteo: d.conteo,
    candidatos: d.candidatos.map((c) => ({
      estudianteId: c.estudiante_id,
      nombre: c.nombre?.trim() || "Estudiante",
      carrera: c.carrera,
      institucion: c.institucion,
      semestre: c.semestre,
      esEgresado: c.es_egresado,
      vacanteId: c.vacante_id,
      vacante: c.vacante,
      porcentaje: Math.round(c.porcentaje),
      explicacion: c.explicacion,
      brechas: c.brechas,
      insignias: c.insignias,
      comparteBigFive: c.comparte_big_five,
      seguimiento: c.seguimiento,
      postuladoEn: c.postulado_en ?? null,
      invitadoEn: c.invitado_en ?? null,
      aceptaContacto: Boolean(c.acepta_contacto),
    })),
  };
}

export async function verCandidato(estudianteId: string, vacanteId: string): Promise<PerfilCandidato> {
  const d = await apiJson<Record<string, unknown>>(
    `/empresa/candidatos/${encodeURIComponent(estudianteId)}?vacante_id=${encodeURIComponent(vacanteId)}`,
    {},
    "No se pudo cargar el candidato."
  );
  return {
    estudianteId: d.estudiante_id as string,
    nombre: ((d.nombre as string | null) ?? "").trim() || "Estudiante",
    resumen: d.resumen as string | null,
    datosAcademicos: d.datos_academicos as PerfilCandidato["datosAcademicos"],
    estudios: d.estudios as PerfilCandidato["estudios"],
    experiencias: d.experiencias as PerfilCandidato["experiencias"],
    habilidades: d.habilidades as PerfilCandidato["habilidades"],
    idiomas: d.idiomas as PerfilCandidato["idiomas"],
    insignias: d.insignias as PerfilCandidato["insignias"],
    bigFive: d.big_five as PerfilCandidato["bigFive"],
    vacanteId: d.vacante_id as string,
    vacante: d.vacante as string,
    coincidencia: d.coincidencia as PerfilCandidato["coincidencia"],
    seguimiento: d.seguimiento as EstadoSeguimiento,
    aceptaContacto: Boolean(d.acepta_contacto),
    correo: (d.correo as string | null) ?? null,
    postulacion: (d.postulacion as PerfilCandidato["postulacion"]) ?? null,
    invitacion: (d.invitacion as PerfilCandidato["invitacion"]) ?? null,
  };
}

/** Invita al candidato a postularse a una vacante vigente. Solo funciona si el estudiante acepta contacto. */
export async function invitarCandidato(estudianteId: string, vacanteId: string, mensaje: string): Promise<{ creada_en: string }> {
  return apiJson(
    `/empresa/candidatos/${encodeURIComponent(estudianteId)}/invitacion`,
    cuerpoJson({ vacante_id: vacanteId, mensaje: mensaje.trim() || null }, "POST"),
    "No se pudo enviar la invitación."
  );
}

export async function cambiarSeguimiento(estudianteId: string, vacanteId: string, estado: EstadoSeguimiento): Promise<void> {
  await apiJson(
    `/empresa/candidatos/${encodeURIComponent(estudianteId)}/seguimiento`,
    cuerpoJson({ vacante_id: vacanteId, estado }, "PUT"),
    "No se pudo guardar el seguimiento."
  );
}

export function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  return ((partes[0]?.[0] ?? "") + (partes[1]?.[0] ?? "")).toUpperCase() || "ES";
}

export function titular(c: { carrera: string | null; semestre: number | null; esEgresado?: boolean | null }): string {
  if (!c.carrera) return "Datos académicos privados";
  if (c.esEgresado) return `${c.carrera} · Egresado`;
  return c.semestre ? `${c.carrera} · ${c.semestre}.º semestre` : c.carrera;
}
