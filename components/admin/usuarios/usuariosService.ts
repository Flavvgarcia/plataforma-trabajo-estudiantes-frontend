import { apiJson, ApiError } from "@/lib/api";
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
 * Las peticiones pasan por el proxy único /api con el token de la sesión.
 */

export { ApiError };

export const MOTIVO_MIN = 5;
export const MOTIVO_MAX = 500;

export interface ConsultaUsuarios {
  busqueda: string;
  filtro: FiltroUsuarios;
  pagina: number; // empieza en 1
  porPagina: number;
}

function admin<T>(ruta: string, init: RequestInit = {}): Promise<T> {
  return apiJson<T>(`/admin${ruta}`, init, "No se pudo completar la operación.");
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
): Promise<ListaUsuarios> {
  const datos = await admin<ListaUsuariosApi>(`/usuarios?${parametros(consulta)}`, { signal });
  return {
    ...datos,
    // El backend también lista administradores; esta vista solo muestra estudiantes y empresas.
    usuarios: datos.usuarios.filter((u) => u.rol !== "administrador").map(aUsuarioAdmin),
  };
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
  const { usuarios } = await admin<MetricasApi>("/metricas", { signal });
  const estudiantes = usuarios.por_rol.estudiante ?? 0;
  const empresas = usuarios.por_rol.reclutador ?? 0;
  return {
    total: estudiantes + empresas,
    estudiantes,
    empresas,
    suspendidos: usuarios.por_estado.suspendido ?? 0,
  };
}

export async function cambiarEstadoUsuario(
  id: string,
  estado: Extract<EstadoUsuario, "activo" | "suspendido">,
  motivo: string,
): Promise<UsuarioAdmin> {
  const actualizado = await admin<UsuarioApi>(`/usuarios/${id}/estado`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ estado, motivo: motivo.trim() }),
  });
  return aUsuarioAdmin(actualizado);
}
