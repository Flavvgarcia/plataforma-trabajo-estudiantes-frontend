import { getStoredAccessToken } from '@/components/auth/authService';
import {
  loadEmpresaVacantes,
  type EmpresaVacante,
  type EstadoVacante,
  type ModalidadVacante,
  type TipoVacante,
} from './mockVacantes';

const API_URL = '/empresa/vacantes/vacantes-api';

interface VacanteApi {
  id: string;
  titulo: string;
  resumen: string | null;
  descripcion: string | null;
  enlace_aplicar: string;
  estado_mx: string | null;
  ciudad: string | null;
  modalidad: ModalidadVacante;
  tipo: 'residencia' | 'practicas' | 'primer_empleo';
  estado: 'vigente' | 'pausada' | 'vencida' | 'retirada';
  vence_en: string | null;
  habilidades?: Array<{ id: string; nombre: string }>;
}

interface CatalogoHabilidad {
  id: string;
  nombre: string;
}

function authHeaders(): HeadersInit {
  const token = getStoredAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function mapEstadoFromApi(estado: VacanteApi['estado']): EstadoVacante {
  if (estado === 'vigente') return 'activa';
  if (estado === 'retirada') return 'cerrada';
  return estado;
}

function mapEstadoToApi(
  estado: EstadoVacante
): 'vigente' | 'pausada' | 'retirada' {
  if (estado === 'activa') return 'vigente';
  if (estado === 'cerrada') return 'retirada';
  if (estado === 'pausada') return 'pausada';
  return 'vigente';
}

function mapVacanteFromApi(raw: VacanteApi): EmpresaVacante {
  const ubicacion =
    raw.modalidad === 'remoto'
      ? 'Remoto'
      : [raw.ciudad, raw.estado_mx].filter(Boolean).join(', ') || 'Sin ubicación';

  return {
    id: raw.id,
    titulo: raw.titulo,
    tituloDetalle: raw.titulo,
    ubicacion,
    modalidad: raw.modalidad,
    tipo: (raw.tipo === 'practicas' ? 'residencia' : raw.tipo) as TipoVacante,
    estado: mapEstadoFromApi(raw.estado),
    sueldoMin: 0,
    sueldoMax: 0,
    fechaCierre: raw.vence_en ? raw.vence_en.slice(0, 10) : '',
    descripcion: raw.descripcion ?? raw.resumen ?? '',
    habilidades: (raw.habilidades ?? []).map((h) => h.nombre),
    candidatosCount: 0,
    matchPromedio: 0,
    vistas: 0,
    guardados: 0,
    candidatos: [],
  };
}

export async function listarEmpresaVacantes(): Promise<EmpresaVacante[]> {
  try {
    const res = await fetch(`${API_URL}/empresa/vacantes`, {
      headers: authHeaders(),
      cache: 'no-store',
    });
    if (!res.ok) return loadEmpresaVacantes();
    const data = (await res.json()) as VacanteApi[];
    return data.map(mapVacanteFromApi);
  } catch {
    return loadEmpresaVacantes();
  }
}

export async function obtenerDetalleEmpresaVacante(
  id: string
): Promise<EmpresaVacante | null> {
  const list = await listarEmpresaVacantes();
  const found = list.find((v) => v.id === id);
  if (!found) return null;

  try {
    const res = await fetch(
      `${API_URL}/vacantes/${encodeURIComponent(id)}`,
      { headers: authHeaders(), cache: 'no-store' }
    );
    if (!res.ok) return found;
    const detail = (await res.json()) as VacanteApi;
    return {
      ...found,
      descripcion: detail.descripcion ?? found.descripcion,
      habilidades: (detail.habilidades ?? []).map((h) => h.nombre),
    };
  } catch {
    return found;
  }
}

async function resolverHabilidadesIds(nombres: string[]): Promise<
  Array<{ habilidad_id: string; obligatoria: boolean; peso: number }>
> {
  if (nombres.length === 0) return [];
  try {
    const res = await fetch(`${API_URL}/habilidades?por_pagina=50`, {
      headers: authHeaders(),
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = (await res.json()) as
      | CatalogoHabilidad[]
      | { habilidades?: CatalogoHabilidad[]; items?: CatalogoHabilidad[] };
    const catalogo = Array.isArray(data)
      ? data
      : data.habilidades ?? data.items ?? [];
    const byName = new Map(
      catalogo.map((h) => [h.nombre.trim().toLowerCase(), h.id])
    );
    return nombres
      .map((n) => byName.get(n.trim().toLowerCase()))
      .filter((id): id is string => Boolean(id))
      .map((habilidad_id) => ({ habilidad_id, obligatoria: true, peso: 3 }));
  } catch {
    return [];
  }
}

export interface GuardarVacanteInput {
  titulo: string;
  ubicacion: string;
  modalidad: ModalidadVacante;
  tipo: TipoVacante;
  fechaCierre: string;
  descripcion: string;
  habilidades: string[];
}

export async function guardarEmpresaVacante(
  mode: 'create' | 'edit',
  input: GuardarVacanteInput,
  vacanteId?: string
): Promise<{ ok: boolean; vacante?: EmpresaVacante; error?: string }> {
  const [ciudadRaw, estadoRaw] = input.ubicacion
    .split(',')
    .map((p) => p.trim());
  const habilidades = await resolverHabilidadesIds(input.habilidades);

  const body = {
    titulo: input.titulo,
    resumen: input.descripcion.slice(0, 480) || null,
    descripcion: input.descripcion || null,
    enlace_aplicar: 'https://talented.mx/postulacion',
    ciudad: input.modalidad === 'remoto' ? null : ciudadRaw || null,
    estado_mx: input.modalidad === 'remoto' ? null : estadoRaw || null,
    modalidad: input.modalidad,
    tipo: input.tipo,
    vence_en: input.fechaCierre ? `${input.fechaCierre}T23:59:59Z` : null,
    habilidades,
  };

  try {
    const url =
      mode === 'edit' && vacanteId
        ? `${API_URL}/empresa/vacantes/${encodeURIComponent(vacanteId)}`
        : `${API_URL}/empresa/vacantes`;
    const res = await fetch(url, {
      method: mode === 'edit' ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => null)) as {
        detail?: string;
      } | null;
      return {
        ok: false,
        error: err?.detail ?? 'No se pudo guardar la vacante en el servidor.',
      };
    }
    const created = (await res.json()) as VacanteApi;
    return { ok: true, vacante: mapVacanteFromApi(created) };
  } catch {
    return { ok: false, error: 'Sin conexión con el servidor backend.' };
  }
}

export async function cambiarEstadoEmpresaVacante(
  vacanteId: string,
  nuevoEstado: EstadoVacante
): Promise<{ ok: boolean; vacante?: EmpresaVacante; error?: string }> {
  try {
    const res = await fetch(
      `${API_URL}/empresa/vacantes/${encodeURIComponent(vacanteId)}/estado`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({ estado: mapEstadoToApi(nuevoEstado) }),
      }
    );
    if (!res.ok) {
      const err = (await res.json().catch(() => null)) as {
        detail?: string;
      } | null;
      return {
        ok: false,
        error: err?.detail ?? 'No se pudo actualizar el estado de la vacante.',
      };
    }
    const updated = (await res.json()) as VacanteApi;
    return { ok: true, vacante: mapVacanteFromApi(updated) };
  } catch {
    return { ok: false, error: 'Sin conexión con el servidor backend.' };
  }
}
