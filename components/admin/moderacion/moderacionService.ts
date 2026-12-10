import { apiJson, cuerpoJson } from "@/lib/api";

export type EstadoReporte = "abierto" | "aclaracion_solicitada" | "mantenida" | "eliminada";
export type AccionModeracion = "pedir_aclaracion" | "mantener" | "eliminar";

export interface ReporteResena {
  id: string;
  estado: EstadoReporte;
  motivo: string;
  creadoEn: string;
  resueltoEn: string | null;
  resolucion: string | null;
  aclaracionPregunta: string | null;
  aclaracionRespuesta: string | null;
  reportadoPor: string | null;
  resenaId: string;
  estadoResena: string;
  comentario: string;
  calificaciones: { clima: number; estabilidad: number; crecimiento: number; trato: number };
  autor: string | null;
  empresaId: string;
  empresa: string;
  reportesDeLaResena: number;
}

interface ReporteApi {
  id: string;
  estado: EstadoReporte;
  motivo: string;
  creado_en: string;
  resuelto_en: string | null;
  resolucion: string | null;
  aclaracion_pregunta: string | null;
  aclaracion_respuesta: string | null;
  reportado_por: string | null;
  resena_id: string;
  estado_resena: string;
  comentario: string;
  clima_laboral: number;
  estabilidad: number;
  crecimiento: number;
  trato_proceso: number;
  autor_correo: string | null;
  autor_nombre: string | null;
  empresa_id: string;
  empresa: string;
  reportes_pendientes_de_la_resena: number;
}

function mapear(r: ReporteApi): ReporteResena {
  return {
    id: r.id,
    estado: r.estado,
    motivo: r.motivo,
    creadoEn: r.creado_en,
    resueltoEn: r.resuelto_en,
    resolucion: r.resolucion,
    aclaracionPregunta: r.aclaracion_pregunta,
    aclaracionRespuesta: r.aclaracion_respuesta,
    reportadoPor: r.reportado_por,
    resenaId: r.resena_id,
    estadoResena: r.estado_resena,
    comentario: r.comentario,
    calificaciones: {
      clima: r.clima_laboral,
      estabilidad: r.estabilidad,
      crecimiento: r.crecimiento,
      trato: r.trato_proceso,
    },
    autor: r.autor_nombre?.trim() || r.autor_correo,
    empresaId: r.empresa_id,
    empresa: r.empresa,
    reportesDeLaResena: r.reportes_pendientes_de_la_resena,
  };
}

export const POR_PAGINA = 10;

/** Sin estado: los pendientes (abiertos y en aclaración). */
export async function listarReportes(
  estado: EstadoReporte | null,
  pagina: number,
  signal?: AbortSignal
): Promise<{ reportes: ReporteResena[]; total: number }> {
  const params = new URLSearchParams({ pagina: String(pagina), por_pagina: String(POR_PAGINA) });
  if (estado) params.set("estado", estado);
  const data = await apiJson<{ total: number; reportes: ReporteApi[] }>(
    `/admin/moderacion/reportes?${params}`,
    { signal },
    "No se pudieron cargar los reportes."
  );
  return { reportes: data.reportes.map(mapear), total: data.total };
}

export async function decidir(id: string, accion: AccionModeracion, mensaje: string): Promise<ReporteResena> {
  return mapear(
    await apiJson<ReporteApi>(
      `/admin/moderacion/reportes/${encodeURIComponent(id)}/decision`,
      cuerpoJson({ accion, mensaje: mensaje.trim() }),
      "No se pudo guardar la decisión."
    )
  );
}
