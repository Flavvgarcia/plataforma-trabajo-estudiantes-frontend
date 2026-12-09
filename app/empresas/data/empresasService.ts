import { getStoredAccessToken } from "@/components/auth/authService";
import type { CategoriaReporte } from "@/components/empresa/resenas/types";
import { empresas as mockEmpresas, getEmpresaById, getResenasByEmpresa, type Empresa } from "./empresas";
import type {
  EmpresaApi,
  EmpresaDetalleApi,
  EmpresaVista,
  ListaEmpresasApi,
  ListaResenasApi,
  NuevaResena,
  Origen,
  ResenaApi,
  ResenaVista,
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
 * Las peticiones pasan por la ruta puente /empresas/empresas-api (evita CORS), que reenvía al
 * backend configurado en NEXT_PUBLIC_API_URL. Si el backend no responde (502/503) o el endpoint no
 * existe (404) se usan los datos de ejemplo. El token es el de la sesión (getStoredAccessToken).
 */

const API_URL = "/empresas/empresas-api";
const TOKEN_STORAGE_KEY = "talented.token";

export const POR_PAGINA_EMPRESAS = 12;
export const POR_PAGINA_RESENAS = 20;
export const COMENTARIO_MAX = 2000;

export const CATEGORIAS: { clave: keyof Omit<NuevaResena, "comentario">; label: string }[] = [
  { clave: "clima_laboral", label: "Clima laboral" },
  { clave: "estabilidad", label: "Estabilidad" },
  { clave: "crecimiento", label: "Crecimiento" },
  { clave: "trato_proceso", label: "Trato en el proceso" },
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

/** Sin conexión o endpoint inexistente: datos de ejemplo. */
function debeUsarDemo(error: unknown) {
  return error instanceof ApiError && [0, 404, 502, 503].includes(error.status);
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
    ubicacion: e.ubicacion,
    verificada: e.verificada,
    calificacion: e.calificacion,
    totalResenas: e.num_resenas,
    categorias: CATEGORIAS.map(({ clave, label }) => ({ label, value: e.promedios[clave] ?? 0 })),
    vacantesVigentes: e.vacantes_vigentes,
    descripcion: "descripcion" in e ? e.descripcion : undefined,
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
  };
}

function empresaDemo(e: Empresa): EmpresaVista {
  return {
    id: e.id,
    nombre: e.nombre,
    sector: e.sector,
    ubicacion: e.ubicacion,
    verificada: false,
    calificacion: e.rating,
    totalResenas: e.totalResenas,
    categorias: e.categorias,
    fuenteExterna: e.fuenteExterna,
  };
}

function resenasDemo(empresaId: string): ResenaVista[] {
  return getResenasByEmpresa(empresaId).map((r) => ({
    id: r.id,
    autor: r.autor,
    rating: r.rating,
    comentario: r.comentario,
    verificada: r.verificada,
    creadoEn: null,
    esMia: false,
  }));
}

// ----- Directorio -----
export interface PaginaEmpresas {
  origen: Origen;
  total: number;
  empresas: EmpresaVista[];
}

export async function listarEmpresas(pagina: number, signal?: AbortSignal): Promise<PaginaEmpresas> {
  const demo = (): PaginaEmpresas => ({
    origen: "demo",
    total: mockEmpresas.length,
    empresas: pagina === 1 ? mockEmpresas.map(empresaDemo) : [],
  });
  if (!API_URL) return demo();
  try {
    const datos = await apiFetch<ListaEmpresasApi>(
      `/empresas?ordenar=calificacion&pagina=${pagina}&por_pagina=${POR_PAGINA_EMPRESAS}`,
      { signal },
    );
    return { origen: "api", total: datos.total, empresas: datos.empresas.map(aEmpresa) };
  } catch (error) {
    if (debeUsarDemo(error)) return demo();
    throw error;
  }
}

// ----- Detalle -----
export interface DetalleEmpresa {
  origen: Origen;
  empresa: EmpresaVista;
  resenas: ResenaVista[];
  totalResenas: number;
  /** El estudiante ya escribió una reseña de esta empresa. */
  yaResenada: boolean;
  /** Ids de reseñas que esta cuenta ya reportó. */
  reportadas: string[];
}

function detalleDemo(id: string): DetalleEmpresa | null {
  const e = getEmpresaById(id);
  if (!e) return null;
  const resenas = resenasDemo(id);
  return { origen: "demo", empresa: empresaDemo(e), resenas, totalResenas: resenas.length, yaResenada: false, reportadas: [] };
}

/** Devuelve null si la empresa no existe. */
export async function obtenerDetalleEmpresa(id: string, signal?: AbortSignal): Promise<DetalleEmpresa | null> {
  if (!API_URL) return detalleDemo(id);
  let empresa: EmpresaDetalleApi;
  try {
    empresa = await apiFetch<EmpresaDetalleApi>(`/empresas/${encodeURIComponent(id)}`, { signal });
  } catch (error) {
    // 404 puede ser "no existe" o "endpoint no disponible": se intenta con los datos de ejemplo.
    if (debeUsarDemo(error)) return detalleDemo(id);
    // Un id que no es UUID (p. ej. de los datos de ejemplo) responde 422.
    if (error instanceof ApiError && error.status === 422) return detalleDemo(id);
    throw error;
  }
  const [lista, yaResenada, reportes] = await Promise.all([
    apiFetch<ListaResenasApi>(`/empresas/${empresa.id}/resenas?pagina=1&por_pagina=${POR_PAGINA_RESENAS}`, { signal }),
    yaResenoEmpresa(empresa.id, signal),
    apiFetch<{ resena_id: string }[]>("/resenas/reportes/mios", { signal }),
  ]);
  return {
    origen: "api",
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
export async function crearResena(empresaId: string, datos: NuevaResena, origen: Origen): Promise<void> {
  if (origen === "demo") return;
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
  origen: Origen,
): Promise<void> {
  if (origen === "demo") return;
  await apiFetch(`/resenas/${resenaId}/reportes`, {
    method: "POST",
    body: JSON.stringify({ categoria, detalle: detalle.trim() }),
  });
}
