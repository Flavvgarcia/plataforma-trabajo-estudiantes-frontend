import { getStoredAccessToken } from "@/components/auth/authService";
import { getEmpresaById, getResenasByEmpresa } from "@/app/empresas/data/empresas";
import { EMPRESA_ACTUAL_ID } from "@/app/empresa/data/sesion";
import type {
  CalificacionEmpresa,
  CategoriaReporte,
  ListaResenasApi,
  MiEmpresaApi,
  MiReporteApi,
  Origen,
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
 * Responder reseñas todavía no existe en el backend (la respuesta solo se guarda en pantalla).
 *
 * Las peticiones pasan por la ruta puente /empresa/resenas/resenas-api (evita CORS), que reenvía al
 * backend configurado en NEXT_PUBLIC_API_URL. Si el backend no responde (502/503) o el endpoint no
 * existe (404) se usan los datos de ejemplo. El token es el de la sesión (getStoredAccessToken).
 */

const API_URL = "/empresa/resenas/resenas-api";
const TOKEN_STORAGE_KEY = "talented.token";

export const DETALLE_MIN = 10;
export const DETALLE_MAX = 500;

export const CATEGORIAS_REPORTE: { valor: CategoriaReporte; label: string }[] = [
  { valor: "ofensiva", label: "Lenguaje ofensivo" },
  { valor: "falsa", label: "Información falsa o inventada" },
  { valor: "datos_personales", label: "Expone datos personales" },
  { valor: "spam", label: "Spam o publicidad" },
  { valor: "otro", label: "Otro motivo" },
];

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// ----- Cliente HTTP -----
function obtenerToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return getStoredAccessToken() ?? window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

async function mensajeDeError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { detail?: unknown };
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail)) {
      return data.detail.map((d: { msg?: string }) => d.msg).filter(Boolean).join(". ");
    }
  } catch {
    // respuesta sin JSON
  }
  return `Error ${res.status}`;
}

async function apiFetch<T>(ruta: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body) headers.set("Content-Type", "application/json");
  const token = obtenerToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${ruta}`, { ...init, headers });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(0, "No se pudo conectar con la API.");
  }
  if (!res.ok) throw new ApiError(res.status, await mensajeDeError(res));
  return (await res.json()) as T;
}

function debeUsarDemo(error: unknown) {
  return error instanceof ApiError && [0, 404, 502, 503].includes(error.status);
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

// ----- Datos de ejemplo -----
function datosDemo(): DatosResenas {
  const empresa = getEmpresaById(EMPRESA_ACTUAL_ID);
  if (!empresa) throw new Error("No hay datos de ejemplo de la empresa");
  return {
    origen: "demo",
    empresa: {
      id: empresa.id,
      nombre: empresa.nombre,
      calificacion: empresa.rating,
      totalResenas: empresa.totalResenas,
      categorias: empresa.categorias,
    },
    fuenteExterna: empresa.fuenteExterna,
    resenas: getResenasByEmpresa(empresa.id).map((r) => ({
      id: r.id,
      autor: r.autor,
      rating: r.rating,
      comentario: r.comentario,
      verificada: r.verificada,
      creadoEn: null,
    })),
    totalResenas: empresa.totalResenas,
    reportadas: [],
  };
}

// ----- Operaciones -----
export interface DatosResenas {
  origen: Origen;
  empresa: CalificacionEmpresa;
  /** Solo en los datos de ejemplo; el backend no tiene fuentes externas. */
  fuenteExterna?: { nombre: string; rating: number; url: string };
  resenas: ResenaEmpresa[];
  totalResenas: number;
  /** Ids de reseñas que esta cuenta ya reportó. */
  reportadas: string[];
}

export const POR_PAGINA = 20;

/** Carga todo lo que necesita la pantalla (primera página de reseñas). */
export async function cargarResenas(signal?: AbortSignal): Promise<DatosResenas> {
  if (!API_URL) return datosDemo();
  try {
    const mia = await apiFetch<MiEmpresaApi>("/empresa/perfil", { signal });
    const [resumen, lista, reportes] = await Promise.all([
      apiFetch<ResumenEmpresaApi>(`/empresas/${mia.id}`, { signal }),
      apiFetch<ListaResenasApi>(`/empresas/${mia.id}/resenas?pagina=1&por_pagina=${POR_PAGINA}`, { signal }),
      apiFetch<MiReporteApi[]>("/resenas/reportes/mios", { signal }),
    ]);
    return {
      origen: "api",
      empresa: aCalificacion(resumen),
      resenas: lista.resenas.map(aResena),
      totalResenas: lista.total,
      reportadas: reportes.map((r) => r.resena_id),
    };
  } catch (error) {
    if (debeUsarDemo(error)) return datosDemo();
    throw error;
  }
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
  origen: Origen,
): Promise<void> {
  if (origen === "demo") return;
  await apiFetch(`/resenas/${resenaId}/reportes`, {
    method: "POST",
    body: JSON.stringify({ categoria, detalle: detalle.trim() }),
  });
}
