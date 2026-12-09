import { getStoredAccessToken } from "@/components/auth/authService";

type ValorJson = string | number | boolean | null | ValorJson[] | { [clave: string]: ValorJson };

export interface EventoAuditoria {
  id: number;
  actor: string;
  actor_id: string | null;
  actor_rol: "administrador" | "reclutador" | "estudiante" | null;
  accion: string;
  entidad: string;
  entidad_id: string | null;
  motivo: string | null;
  detalle: ValorJson;
  creado_en: string;
}

export interface PaginaAuditoria {
  total: number;
  pagina: number;
  por_pagina: number;
  eventos: EventoAuditoria[];
}

export interface ResumenAuditoria {
  eventosHoy: number;
  tiposAccion: number;
  entidades: string[];
}

interface FiltrosAuditoria {
  dias: number;
  busqueda: string;
  entidad: string;
}

const apiUrl = "/admin/auditoria/auditoria-api";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const filasPorPagina = 8;
export const maximoBusqueda = 100;

async function consultar<T>(ruta: string, signal: AbortSignal): Promise<T> {
  const token = getStoredAccessToken();
  if (!token) throw new Error("Inicia sesión como administrador para consultar la auditoría.");

  const respuesta = await fetch(`${apiUrl}/${ruta}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal,
  });
  if (respuesta.status === 401) throw new Error("Tu sesión expiró. Vuelve a iniciar sesión.");
  if (respuesta.status === 403) throw new Error("Tu cuenta no tiene acceso al registro de auditoría.");
  if (!respuesta.ok) {
    const datos: { detail?: unknown } | null = await respuesta.json().catch(() => null);
    throw new Error(
      typeof datos?.detail === "string" ? datos.detail : "No se pudo consultar la API de auditoría.",
    );
  }
  return respuesta.json() as Promise<T>;
}

function inicioPeriodo(dias: number, referencia: Date) {
  const desde = new Date(referencia);
  desde.setUTCHours(0, 0, 0, 0);
  desde.setUTCDate(desde.getUTCDate() - (dias - 1));
  return desde.toISOString();
}

function parametros({ dias, busqueda, entidad }: FiltrosAuditoria, referencia: Date) {
  const params = new URLSearchParams({ desde: inicioPeriodo(dias, referencia) });
  const termino = busqueda.trim();
  if (termino) params.set(uuid.test(termino) ? "entidad_id" : "actor", termino);
  if (entidad) params.set("entidad", entidad);
  return params;
}

export function listarEventos(filtros: FiltrosAuditoria, pagina: number, signal: AbortSignal) {
  const params = parametros(filtros, new Date());
  params.set("pagina", String(pagina));
  params.set("por_pagina", String(filasPorPagina));
  return consultar<PaginaAuditoria>(`eventos?${params}`, signal);
}

export async function obtenerResumen(signal: AbortSignal): Promise<ResumenAuditoria> {
  const ahora = new Date();
  const params = new URLSearchParams({
    desde: inicioPeriodo(1, ahora),
    hasta: ahora.toISOString(),
    por_pagina: "1",
  });
  const [hoy, acciones] = await Promise.all([
    consultar<PaginaAuditoria>(`eventos?${params}`, signal),
    consultar<{ accion: string; entidad: string }[]>("acciones", signal),
  ]);
  return {
    eventosHoy: hoy.total,
    tiposAccion: new Set(acciones.map(({ accion }) => accion)).size,
    entidades: [...new Set(acciones.map(({ entidad }) => entidad))],
  };
}

export async function listarEventosParaExportar(filtros: FiltrosAuditoria, signal: AbortSignal) {
  const corte = new Date();
  const params = parametros(filtros, corte);
  params.set("hasta", corte.toISOString());
  params.set("por_pagina", "200");

  const eventos: EventoAuditoria[] = [];
  for (let pagina = 1; ; pagina++) {
    params.set("pagina", String(pagina));
    const lote = await consultar<PaginaAuditoria>(`eventos?${params}`, signal);
    eventos.push(...lote.eventos);
    if (lote.pagina * lote.por_pagina >= lote.total) return eventos;
  }
}
