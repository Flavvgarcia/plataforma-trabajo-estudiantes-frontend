import type { CategoriaReporte } from "@/components/empresa/resenas/types";
import { apiJson, ApiError } from "@/lib/api";
import type {
  EmpresaApi,
  EmpresaDetalleApi,
  EmpresaVista,
  ListaEmpresasApi,
  ListaResenasApi,
  NuevaResena,
  OpcionEmpresa,
  ResenaApi,
  ResenaVista,
  Aclaracion,
} from "./types";

/**
 * Servicio de la sección Empresas (estudiante). Endpoints del backend:
 * - GET  /empresas?ordenar=&pagina=&por_pagina=   -> directorio con calificación promedio
 * - GET  /empresas/{id}                           -> detalle y promedios por categoría
 * - GET  /empresas/{id}/resenas?pagina=           -> reseñas publicadas (autor anónimo, `es_mia`)
 * - GET  /resenas/mias                            -> para saber si ya reseñé la empresa (estudiante)
 * - GET  /resenas/reportes/mios                   -> reseñas que ya reporté
 * - POST /resenas/{id}/reportes                   -> reportar una reseña
 * - POST /empresas/{id}/resenas                   -> nueva reseña (estudiante; una por empresa)
 *
 * Las peticiones pasan por el proxy único /api con el token de la sesión. Si algo falla se
 * muestra el error; ya no hay datos de ejemplo.
 */

export const POR_PAGINA_EMPRESAS = 12;
export const POR_PAGINA_RESENAS = 20;
export const COMENTARIO_MAX = 2000;

export const CATEGORIAS: { clave: keyof Omit<NuevaResena, "comentario">; label: string }[] = [
  { clave: "clima_laboral", label: "Clima laboral" },
  { clave: "estabilidad", label: "Estabilidad" },
  { clave: "crecimiento", label: "Crecimiento" },
  { clave: "trato_proceso", label: "Trato en el proceso" },
];

export { ApiError };

async function apiFetch<T>(ruta: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  return apiJson<T>(ruta, { ...init, headers }, "No se pudo completar la operación.");
}

export function mensajeError(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 401) return "Tu sesión no es válida o expiró. Inicia sesión de nuevo.";
    if (error.status === 403) return `No tienes acceso: ${error.message}`;
    return error.message;
  }
  return error instanceof Error ? error.message : "Ocurrió un error inesperado.";
}

// ----- Conversión -----
function aEmpresa(e: EmpresaApi | EmpresaDetalleApi): EmpresaVista {
  return {
    id: e.id,
    nombre: e.nombre,
    sector: e.sector_texto ?? undefined,
    tamano: e.tamano_texto ?? undefined,
    logoUrl: e.logo_url ? `/api${e.logo_url}` : null,
    ubicacion: e.ubicacion,
    verificada: e.verificada,
    calificacion: e.calificacion,
    totalResenas: e.num_resenas,
    categorias: CATEGORIAS.map(({ clave, label }) => ({ label, value: e.promedios[clave] ?? 0 })),
    vacantesVigentes: e.vacantes_vigentes,
    descripcion: "descripcion" in e ? e.descripcion : undefined,
    sitioWeb: e.sitio_web,
    vacantes: "vacantes" in e ? e.vacantes : undefined,
  };
}

function aResena(r: ResenaApi): ResenaVista {
  return {
    id: r.id,
    autor: r.autor,
    rating: r.promedio,
    comentario: r.comentario,
    verificada: r.verificada,
    creadoEn: r.creado_en,
    esMia: r.es_mia,
    calificaciones: {
      clima_laboral: r.clima_laboral,
      estabilidad: r.estabilidad,
      crecimiento: r.crecimiento,
      trato_proceso: r.trato_proceso,
    },
  };
}

// ----- Directorio -----
export interface PaginaEmpresas {
  total: number;
  empresas: EmpresaVista[];
}

export interface FiltrosEmpresas {
  q?: string;
  sector?: string;
  tamano?: string;
  conVacantes?: boolean;
}

export async function listarEmpresas(
  pagina: number,
  filtros: FiltrosEmpresas = {},
  signal?: AbortSignal,
): Promise<PaginaEmpresas> {
  const params = new URLSearchParams({
    ordenar: "calificacion",
    pagina: String(pagina),
    por_pagina: String(POR_PAGINA_EMPRESAS),
  });
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  if (filtros.sector) params.set("sector", filtros.sector);
  if (filtros.tamano) params.set("tamano", filtros.tamano);
  if (filtros.conVacantes) params.set("con_vacantes", "true");
  const datos = await apiFetch<ListaEmpresasApi>(`/empresas?${params}`, { signal });
  return { total: datos.total, empresas: datos.empresas.map(aEmpresa) };
}

/** Sectores y tamaños válidos para los filtros (pública). */
export async function opcionesEmpresa(): Promise<{ sectores: OpcionEmpresa[]; tamanos: OpcionEmpresa[] }> {
  return apiFetch("/empresas/opciones");
}

// ----- Detalle -----
export interface DetalleEmpresa {
  empresa: EmpresaVista;
  resenas: ResenaVista[];
  totalResenas: number;
  /** El estudiante ya escribió una reseña de esta empresa. */
  yaResenada: boolean;
  /** Ids de reseñas que esta cuenta ya reportó. */
  reportadas: string[];
}

/** Devuelve null si la empresa no existe. */
export async function obtenerDetalleEmpresa(id: string, signal?: AbortSignal): Promise<DetalleEmpresa | null> {
  let empresa: EmpresaDetalleApi;
  try {
    empresa = await apiFetch<EmpresaDetalleApi>(`/empresas/${encodeURIComponent(id)}`, { signal });
  } catch (error) {
    // 404: no existe; 422: el id no es un UUID válido.
    if (error instanceof ApiError && (error.status === 404 || error.status === 422)) return null;
    throw error;
  }
  const [lista, yaResenada, reportes] = await Promise.all([
    apiFetch<ListaResenasApi>(`/empresas/${empresa.id}/resenas?pagina=1&por_pagina=${POR_PAGINA_RESENAS}`, { signal }),
    yaResenoEmpresa(empresa.id, signal),
    apiFetch<{ resena_id: string }[]>("/resenas/reportes/mios", { signal }),
  ]);
  return {
    empresa: aEmpresa(empresa),
    resenas: lista.resenas.map(aResena),
    totalResenas: lista.total,
    yaResenada,
    reportadas: reportes.map((r) => r.resena_id),
  };
}

export async function listarMasResenas(empresaId: string, pagina: number): Promise<ResenaVista[]> {
  const lista = await apiFetch<ListaResenasApi>(
    `/empresas/${empresaId}/resenas?pagina=${pagina}&por_pagina=${POR_PAGINA_RESENAS}`,
  );
  return lista.resenas.map(aResena);
}

/** Solo los estudiantes tienen /resenas/mias; para otros roles se asume que no. */
async function yaResenoEmpresa(empresaId: string, signal?: AbortSignal): Promise<boolean> {
  try {
    const mias = await apiFetch<ResenaApi[]>("/resenas/mias", { signal });
    return mias.some((r) => r.empresa_id === empresaId);
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return false;
    throw error;
  }
}

// ----- Nueva reseña -----
export async function crearResena(empresaId: string, datos: NuevaResena): Promise<void> {
  const comentario = datos.comentario?.trim();
  await apiFetch(`/empresas/${empresaId}/resenas`, {
    method: "POST",
    body: JSON.stringify({ ...datos, comentario: comentario || null }),
  });
}

export async function reportarResena(
  resenaId: string,
  categoria: CategoriaReporte,
  detalle: string,
): Promise<void> {
  await apiFetch(`/resenas/${resenaId}/reportes`, {
    method: "POST",
    body: JSON.stringify({ categoria, detalle: detalle.trim() }),
  });
}

// ----- Mis reseñas -----
export async function editarResena(resenaId: string, datos: NuevaResena): Promise<void> {
  const comentario = datos.comentario?.trim();
  await apiFetch(`/resenas/${encodeURIComponent(resenaId)}`, {
    method: "PUT",
    body: JSON.stringify({ ...datos, comentario: comentario || null }),
  });
}

export async function borrarResena(resenaId: string): Promise<void> {
  await apiFetch(`/resenas/${encodeURIComponent(resenaId)}`, { method: "DELETE" });
}

/** Preguntas de moderación pendientes sobre mis reseñas (solo estudiantes). */
export async function listarAclaraciones(signal?: AbortSignal): Promise<Aclaracion[]> {
  const datos = await apiFetch<
    Array<{
      reporte_id: string;
      resena_id: string;
      empresa: string;
      comentario: string | null;
      aclaracion_pregunta: string;
      aclaracion_respuesta: string | null;
    }>
  >("/resenas/aclaraciones", { signal });
  return datos.map((a) => ({
    reporteId: a.reporte_id,
    resenaId: a.resena_id,
    empresa: a.empresa,
    comentario: a.comentario,
    pregunta: a.aclaracion_pregunta,
    respuesta: a.aclaracion_respuesta,
  }));
}

export async function responderAclaracion(reporteId: string, respuesta: string): Promise<void> {
  await apiFetch(`/resenas/aclaraciones/${encodeURIComponent(reporteId)}`, {
    method: "POST",
    body: JSON.stringify({ respuesta: respuesta.trim() }),
  });
}
