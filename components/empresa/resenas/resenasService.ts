import { apiJson, ApiError } from "@/lib/api";
import type {
  CalificacionEmpresa,
  CategoriaReporte,
  ListaResenasApi,
  MiEmpresaApi,
  MiReporteApi,
  ResenaApi,
  ResenaEmpresa,
  ResumenEmpresaApi,
} from "./types";

/**
 * Servicio de Empresa > Reseñas. Endpoints del backend (rol reclutador):
 * - GET  /empresa/perfil                   -> id de la empresa propia
 * - GET  /empresas/{id}                    -> calificación y promedios por categoría
 * - GET  /empresas/{id}/resenas?pagina=    -> reseñas publicadas (autor anónimo)
 * - GET  /resenas/reportes/mios            -> reseñas que ya reporté
 * - POST /resenas/{id}/reportes            -> { categoria, detalle (10 a 500) }
 *
 * Responder reseñas todavía no existe en el backend, así que la pantalla no ofrece esa opción.
 * Las peticiones pasan por el proxy único /api con el token de la sesión.
 */

export const DETALLE_MIN = 10;
export const DETALLE_MAX = 500;

export const CATEGORIAS_REPORTE: { valor: CategoriaReporte; label: string }[] = [
  { valor: "ofensiva", label: "Lenguaje ofensivo" },
  { valor: "falsa", label: "Información falsa o inventada" },
  { valor: "datos_personales", label: "Expone datos personales" },
  { valor: "spam", label: "Spam o publicidad" },
  { valor: "otro", label: "Otro motivo" },
];

export { ApiError };

async function apiFetch<T>(ruta: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  return apiJson<T>(ruta, { ...init, headers }, "No se pudo completar la operación.");
}

// ----- Conversión -----
function aCalificacion(e: ResumenEmpresaApi): CalificacionEmpresa {
  return {
    id: e.id,
    nombre: e.nombre,
    calificacion: e.calificacion,
    totalResenas: e.num_resenas,
    categorias: [
      { label: "Clima laboral", value: e.promedios.clima_laboral },
      { label: "Estabilidad", value: e.promedios.estabilidad },
      { label: "Crecimiento", value: e.promedios.crecimiento },
      { label: "Trato en el proceso", value: e.promedios.trato_proceso },
    ],
  };
}

function aResena(r: ResenaApi): ResenaEmpresa {
  return {
    id: r.id,
    autor: r.autor,
    rating: r.promedio,
    comentario: r.comentario,
    verificada: r.verificada,
    creadoEn: r.creado_en,
  };
}

// ----- Operaciones -----
export interface DatosResenas {
  empresa: CalificacionEmpresa;
  resenas: ResenaEmpresa[];
  totalResenas: number;
  /** Ids de reseñas que esta cuenta ya reportó. */
  reportadas: string[];
}

export const POR_PAGINA = 20;

/** Carga todo lo que necesita la pantalla (primera página de reseñas). */
export async function cargarResenas(signal?: AbortSignal): Promise<DatosResenas> {
  const mia = await apiFetch<MiEmpresaApi>("/empresa/perfil", { signal });
  const [resumen, lista, reportes] = await Promise.all([
    apiFetch<ResumenEmpresaApi>(`/empresas/${mia.id}`, { signal }),
    apiFetch<ListaResenasApi>(`/empresas/${mia.id}/resenas?pagina=1&por_pagina=${POR_PAGINA}`, { signal }),
    apiFetch<MiReporteApi[]>("/resenas/reportes/mios", { signal }),
  ]);
  return {
    empresa: aCalificacion(resumen),
    resenas: lista.resenas.map(aResena),
    totalResenas: lista.total,
    reportadas: reportes.map((r) => r.resena_id),
  };
}

/** Siguientes páginas de reseñas ("Ver más"). */
export async function listarMasResenas(empresaId: string, pagina: number): Promise<ResenaEmpresa[]> {
  const lista = await apiFetch<ListaResenasApi>(
    `/empresas/${empresaId}/resenas?pagina=${pagina}&por_pagina=${POR_PAGINA}`,
  );
  return lista.resenas.map(aResena);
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
