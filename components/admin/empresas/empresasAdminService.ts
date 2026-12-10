import { apiJson, cuerpoJson } from "@/lib/api";

export type EstadoEmpresa = "activa" | "suspendida";

export interface EmpresaAdmin {
  id: string;
  nombre: string;
  sitioWeb: string | null;
  ubicacion: string | null;
  sector: string | null;
  tamano: string | null;
  estado: EstadoEmpresa;
  verificada: boolean;
  creadaEn: string;
  miembros: number;
  vacantesTotales: number;
  vacantesVigentes: number;
  resenas: number;
  reportesPendientes: number;
}

interface EmpresaApi {
  id: string;
  nombre: string;
  sitio_web: string | null;
  ubicacion: string | null;
  sector: string | null;
  tamano: string | null;
  estado: EstadoEmpresa;
  verificada: boolean;
  creado_en: string;
  miembros: number;
  vacantes_totales: number;
  vacantes_vigentes: number;
  resenas: number;
  reportes_pendientes: number;
}

function mapear(e: EmpresaApi): EmpresaAdmin {
  return {
    id: e.id,
    nombre: e.nombre,
    sitioWeb: e.sitio_web,
    ubicacion: e.ubicacion,
    sector: e.sector,
    tamano: e.tamano,
    estado: e.estado,
    verificada: e.verificada,
    creadaEn: e.creado_en,
    miembros: e.miembros,
    vacantesTotales: e.vacantes_totales,
    vacantesVigentes: e.vacantes_vigentes,
    resenas: e.resenas,
    reportesPendientes: e.reportes_pendientes,
  };
}

export const POR_PAGINA = 20;

export async function listarEmpresasAdmin(
  filtros: { estado?: EstadoEmpresa; q?: string },
  pagina: number,
  signal?: AbortSignal
): Promise<{ empresas: EmpresaAdmin[]; total: number }> {
  const params = new URLSearchParams({ pagina: String(pagina), por_pagina: String(POR_PAGINA) });
  if (filtros.estado) params.set("estado", filtros.estado);
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  const data = await apiJson<{ total: number; empresas: EmpresaApi[] }>(
    `/admin/empresas?${params}`,
    { signal },
    "No se pudieron cargar las empresas."
  );
  return { empresas: data.empresas.map(mapear), total: data.total };
}

export async function cambiarEstadoEmpresa(id: string, estado: EstadoEmpresa, motivo: string): Promise<EmpresaAdmin> {
  return mapear(
    await apiJson<EmpresaApi>(
      `/admin/empresas/${encodeURIComponent(id)}/estado`,
      cuerpoJson({ estado, motivo: motivo.trim() }, "PATCH"),
      "No se pudo cambiar el estado de la empresa."
    )
  );
}

export async function cambiarVerificacion(id: string, verificada: boolean, motivo: string): Promise<EmpresaAdmin> {
  return mapear(
    await apiJson<EmpresaApi>(
      `/admin/empresas/${encodeURIComponent(id)}/verificacion`,
      cuerpoJson({ verificada, motivo: motivo.trim() }, "PATCH"),
      "No se pudo cambiar la verificación."
    )
  );
}
