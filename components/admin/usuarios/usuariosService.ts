import { getStoredAccessToken } from "@/components/auth/authService";
import { mockResumenUsuarios, mockUsuarios } from "./mockUsuarios";
import type {
  EstadoUsuario,
  FiltroUsuarios,
  ListaUsuarios,
  ListaUsuariosApi,
  ResumenUsuarios,
  UsuarioAdmin,
  UsuarioApi,
} from "./types";

/**
 * Servicio de Admin > Usuarios. Endpoints del backend (rol administrador):
 * - GET   /admin/usuarios?rol=&estado=&q=&pagina=&por_pagina=  -> ListaUsuariosApi
 * - GET   /admin/metricas                                      -> conteos por rol y estado
 * - PATCH /admin/usuarios/{id}/estado  { estado, motivo }      -> usuario actualizado
 *   (motivo obligatorio, 5 a 500 caracteres; queda en la bitácora)
 *
 * La URL base sale de NEXT_PUBLIC_API_URL (.env.local). Si no está configurada, si la API no
 * responde o si el endpoint todavía no existe (404), se usan los datos de ejemplo (`origen: "demo"`).
 * La API protege sus rutas con `Authorization: Bearer <token>`; mientras el login no esté
 * conectado, el token se lee de localStorage (`talented.token`).
 */

const API_URL = "/admin/usuarios/usuarios-api";
const TOKEN_STORAGE_KEY = "talented.token";

export type Origen = "api" | "demo";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const MOTIVO_MIN = 5;
export const MOTIVO_MAX = 500;

export interface ConsultaUsuarios {
  busqueda: string;
  filtro: FiltroUsuarios;
  pagina: number; // empieza en 1
  porPagina: number;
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

/** FastAPI responde `{ detail: string }` o, en errores de validación, `{ detail: [{ msg }] }`. */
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

/** Sin URL, sin conexión o endpoint inexistente: se trabaja con los datos de ejemplo. */
function debeUsarDemo(error: unknown) {
  return error instanceof ApiError && (error.status === 0 || error.status === 404);
}

// ----- Datos de ejemplo -----
let demoUsuarios = mockUsuarios.filter((u) => u.rol !== "administrador");

function normalizar(texto: string) {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function listarDemo({ busqueda, filtro, pagina, porPagina }: ConsultaUsuarios): ListaUsuarios {
  const q = normalizar(busqueda.trim());
  const todos = demoUsuarios.filter((u) => {
    const pasaFiltro =
      filtro === "estudiantes"
        ? u.rol === "estudiante"
        : filtro === "empresas"
          ? u.rol === "reclutador"
          : filtro === "suspendidos"
            ? u.estado === "suspendido"
            : true;
    return pasaFiltro && (!q || normalizar(`${u.nombre} ${u.correo}`).includes(q));
  });
  return {
    total: todos.length,
    pagina,
    por_pagina: porPagina,
    usuarios: todos.slice((pagina - 1) * porPagina, pagina * porPagina),
  };
}

// ----- Conversión de la respuesta del backend -----
export function aUsuarioAdmin(u: UsuarioApi): UsuarioAdmin {
  return {
    id: u.id,
    nombre: u.empresa?.trim() || u.nombre?.trim() || u.correo,
    correo: u.correo,
    rol: u.rol,
    estado: u.estado,
    creado_en: u.creado_en,
    ultimo_acceso: u.ultimo_acceso_en,
    perfil_completo: u.perfil_completo === null ? null : Math.round(u.perfil_completo),
    tipo_registro: u.tipo_registro,
    empresa: u.empresa,
  };
}

/** Filtros de la vista -> parámetros del backend. */
function parametros({ busqueda, filtro, pagina, porPagina }: ConsultaUsuarios) {
  const params = new URLSearchParams({ pagina: String(pagina), por_pagina: String(porPagina) });
  if (filtro === "estudiantes") params.set("rol", "estudiante");
  if (filtro === "empresas") params.set("rol", "reclutador");
  if (filtro === "suspendidos") params.set("estado", "suspendido");
  if (busqueda.trim()) params.set("q", busqueda.trim());
  return params;
}

interface MetricasApi {
  usuarios: { por_rol: Record<string, number>; por_estado: Record<string, number> };
}

// ----- Operaciones -----
export async function listarUsuarios(
  consulta: ConsultaUsuarios,
  signal?: AbortSignal,
): Promise<ListaUsuarios & { origen: Origen }> {
  if (!API_URL) return { ...listarDemo(consulta), origen: "demo" };
  try {
    const datos = await apiFetch<ListaUsuariosApi>(`/usuarios?${parametros(consulta)}`, { signal });
    return {
      ...datos,
      // El backend también lista administradores; esta vista solo muestra estudiantes y empresas.
      usuarios: datos.usuarios.filter((u) => u.rol !== "administrador").map(aUsuarioAdmin),
      origen: "api",
    };
  } catch (error) {
    if (debeUsarDemo(error)) return { ...listarDemo(consulta), origen: "demo" };
    throw error;
  }
}

/** Todas las páginas de la consulta actual (para exportar a CSV). */
export async function listarTodosLosUsuarios(
  consulta: Pick<ConsultaUsuarios, "busqueda" | "filtro">,
): Promise<UsuarioAdmin[]> {
  const porPagina = 100;
  const usuarios: UsuarioAdmin[] = [];
  for (let pagina = 1; ; pagina++) {
    const lote = await listarUsuarios({ ...consulta, pagina, porPagina });
    usuarios.push(...lote.usuarios);
    // Se avanza por páginas del backend (algunas filas de administradores se descartan).
    if (pagina * porPagina >= lote.total) return usuarios;
  }
}

export async function obtenerResumenUsuarios(signal?: AbortSignal): Promise<ResumenUsuarios> {
  const demo = () => ({
    ...mockResumenUsuarios,
    suspendidos: demoUsuarios.filter((u) => u.estado === "suspendido").length,
  });
  if (!API_URL) return demo();
  try {
    const { usuarios } = await apiFetch<MetricasApi>("/metricas", { signal });
    const estudiantes = usuarios.por_rol.estudiante ?? 0;
    const empresas = usuarios.por_rol.reclutador ?? 0;
    return {
      total: estudiantes + empresas,
      estudiantes,
      empresas,
      suspendidos: usuarios.por_estado.suspendido ?? 0,
    };
  } catch (error) {
    if (debeUsarDemo(error)) return demo();
    throw error;
  }
}

export async function cambiarEstadoUsuario(
  id: string,
  estado: Extract<EstadoUsuario, "activo" | "suspendido">,
  motivo: string,
  origen: Origen,
): Promise<UsuarioAdmin> {
  if (origen === "demo") {
    demoUsuarios = demoUsuarios.map((u) => (u.id === id ? { ...u, estado } : u));
    const actualizado = demoUsuarios.find((u) => u.id === id);
    if (!actualizado) throw new Error("Usuario no encontrado");
    return actualizado;
  }
  const actualizado = await apiFetch<UsuarioApi>(`/usuarios/${id}/estado`, {
    method: "PATCH",
    body: JSON.stringify({ estado, motivo: motivo.trim() }),
  });
  return aUsuarioAdmin(actualizado);
}
