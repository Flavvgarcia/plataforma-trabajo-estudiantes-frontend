/**
 * Cliente único para hablar con el backend de Talented.
 *
 * Todas las peticiones pasan por el proxy de Next.js en `/api/...`, que las
 * reenvía al backend. La ruta que recibe `apiFetch` es la misma del backend
 * (por ejemplo `/vacantes?pagina=2` o `/perfil/cv`).
 */

import { obtenerToken } from "./sesion";

export const API_BASE = "/api";

export class ApiError extends Error {
  readonly status: number;

  constructor(mensaje: string, status: number) {
    super(mensaje);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface OpcionesApi extends RequestInit {
  /** Token a usar; por defecto el de la sesión guardada. `null` manda la petición sin token. */
  token?: string | null;
}

export function rutaApi(ruta: string): string {
  return `${API_BASE}${ruta.startsWith("/") ? ruta : `/${ruta}`}`;
}

/** Hace la petición y regresa la respuesta tal cual (útil para PDF, imágenes o códigos de estado). */
export async function apiFetch(ruta: string, opciones: OpcionesApi = {}): Promise<Response> {
  const { token: tokenExplicito, headers: encabezados, cache, ...resto } = opciones;
  const headers = new Headers(encabezados);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  const token = tokenExplicito === undefined ? obtenerToken() : tokenExplicito;
  if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
  return fetch(rutaApi(ruta), { ...resto, headers, cache: cache ?? "no-store" });
}

interface ErrorValidacion {
  msg?: string;
}

/** Saca el mensaje de error que manda FastAPI (`detail` en texto o lista de validación). */
export async function mensajeDeError(respuesta: Response, porDefecto: string): Promise<string> {
  try {
    const datos = (await respuesta.clone().json()) as { detail?: string | ErrorValidacion[] };
    if (typeof datos.detail === "string" && datos.detail.trim()) return datos.detail.trim();
    if (Array.isArray(datos.detail)) {
      const mensajes = datos.detail
        .map((item) => item.msg?.replace(/^Value error,\s*/i, "").trim())
        .filter((m): m is string => Boolean(m));
      if (mensajes.length) return mensajes.join(" ");
    }
  } catch {
    // Respuesta sin JSON.
  }
  if (respuesta.status === 401) return "Tu sesión expiró. Vuelve a iniciar sesión.";
  if (respuesta.status === 403) return "Tu cuenta no tiene permiso para esta acción.";
  return porDefecto;
}

/** Petición que espera JSON. Lanza `ApiError` con el mensaje del backend si falla. */
export async function apiJson<T>(
  ruta: string,
  opciones: OpcionesApi = {},
  errorPorDefecto = "No se pudo completar la operación.",
): Promise<T> {
  let respuesta: Response;
  try {
    respuesta = await apiFetch(ruta, opciones);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError("No se pudo conectar con el servidor de Talented.", 0);
  }
  if (!respuesta.ok) {
    throw new ApiError(await mensajeDeError(respuesta, errorPorDefecto), respuesta.status);
  }
  if (respuesta.status === 204) return undefined as T;
  return (await respuesta.json()) as T;
}

/** Atajo para mandar un cuerpo JSON. */
export function cuerpoJson(datos: unknown, metodo = "POST"): RequestInit {
  return {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  };
}
