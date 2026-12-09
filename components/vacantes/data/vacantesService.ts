import { getStoredAccessToken } from '@/components/auth/authService';
import mockVacantesData from './mockVacantes.json';
import type {
  CategoriaHabilidad,
  EstadoGap,
  EstadoVacante,
  GapItem,
  HabilidadCoincidente,
  Modalidad,
  TipoFuente,
  TipoVacante,
  VacanteConCoincidencia,
} from './types';

const API_URL = '/vacantes/vacantes-api';

export const mockVacantes: VacanteConCoincidencia[] =
  mockVacantesData as VacanteConCoincidencia[];

interface VacanteApiItem {
  id: string;
  titulo: string;
  resumen: string | null;
  descripcion?: string | null;
  enlace_aplicar: string;
  estado_mx: string | null;
  ciudad: string | null;
  modalidad: Modalidad;
  tipo: TipoVacante;
  carreras: string[] | null;
  estado: EstadoVacante;
  publicada_en: string;
  vence_en: string | null;
  fuente: string;
  tipo_fuente?: TipoFuente;
  empresa_id: string | null;
  empresa: string | null;
  coincidencia?: number;
  habilidades?: Array<{
    id: string;
    nombre: string;
    categoria: CategoriaHabilidad;
    obligatoria: boolean;
    nivel_minimo: number | null;
    peso: number;
  }>;
}

interface CoincidenciaApi {
  vacante_id: string;
  porcentaje: number;
  explicacion: string;
  version_algoritmo: string;
  cumplidas: string[];
  brechas: Array<{
    id: string;
    habilidad_id: string;
    habilidad: string;
    categoria: CategoriaHabilidad;
    tipo: string;
    obligatoria: boolean;
    nivel_actual: number | null;
    nivel_actual_texto: string | null;
    nivel_requerido: number | null;
    nivel_requerido_texto: string | null;
    estado: EstadoGap;
    marcado_incorrecto: boolean;
  }>;
}

function authHeaders(): HeadersInit {
  const token = getStoredAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function inferFuenteTipo(nombre: string, explicit?: TipoFuente): TipoFuente {
  if (explicit) return explicit;
  const lower = nombre.toLowerCase();
  if (lower.includes('talented')) return 'directa';
  if (lower.includes('adzuna') || lower.includes('jooble')) return 'api';
  return 'enlace';
}

function mapVacanteBase(
  raw: VacanteApiItem,
  coincidencia?: CoincidenciaApi | null
): VacanteConCoincidencia {
  const habilidadesCoincidentes: HabilidadCoincidente[] = coincidencia
    ? coincidencia.cumplidas.map((nombre) => {
        const match = raw.habilidades?.find((h) => h.nombre === nombre);
        return {
          habilidad_id: match?.id ?? nombre,
          nombre,
          categoria: match?.categoria ?? 'tecnica',
          evidencia: 'Presente en tu perfil',
        };
      })
    : [];

  const gaps: GapItem[] = coincidencia
    ? coincidencia.brechas.map((b) => ({
        id: b.id,
        habilidad_id: b.habilidad_id,
        nombre: b.habilidad,
        categoria: b.categoria,
        obligatoria: b.obligatoria,
        motivo_vacante: b.nivel_requerido_texto
          ? `Requiere nivel ${b.nivel_requerido_texto}${b.obligatoria ? ' (obligatoria)' : ''}.`
          : b.obligatoria
            ? 'Habilidad obligatoria para la vacante.'
            : 'Habilidad deseable para la vacante.',
        estado: b.estado,
        marcado_incorrecto: b.marcado_incorrecto,
        evidencia: null,
      }))
    : [];

  return {
    id: raw.id,
    titulo: raw.titulo,
    resumen: raw.resumen ?? '',
    enlace_aplicar: raw.enlace_aplicar,
    estado_mx: raw.estado_mx ?? '',
    ciudad: raw.ciudad ?? '',
    modalidad: raw.modalidad,
    tipo: raw.tipo,
    carreras: raw.carreras ?? [],
    estado: raw.estado,
    publicada_en: raw.publicada_en,
    vence_en: raw.vence_en ?? '',
    empresa: {
      id: raw.empresa_id ?? '',
      nombre: raw.empresa ?? 'Empresa confidencial',
    },
    fuente: {
      id: raw.fuente,
      nombre: raw.fuente,
      tipo: inferFuenteTipo(raw.fuente, raw.tipo_fuente),
    },
    coincidencia: {
      id: coincidencia?.vacante_id ?? raw.id,
      porcentaje: Math.round(
        coincidencia?.porcentaje ?? raw.coincidencia ?? 0
      ),
      explicacion: coincidencia?.explicacion ?? '',
      version_algoritmo: coincidencia?.version_algoritmo ?? '',
      calculada_en: '',
      habilidades_coincidentes: habilidadesCoincidentes,
      gaps,
    },
  };
}

export async function fetchVacantes(): Promise<{
  vacantes: VacanteConCoincidencia[];
  fromApi: boolean;
}> {
  try {
    const res = await fetch(
      `${API_URL}/vacantes?ordenar=coincidencia&por_pagina=50`,
      { headers: authHeaders(), cache: 'no-store' }
    );
    if (!res.ok) {
      return { vacantes: getVacantes(), fromApi: false };
    }
    const data = (await res.json()) as { vacantes?: VacanteApiItem[] };
    const list = (data.vacantes ?? []).map((v) => mapVacanteBase(v));
    return { vacantes: list, fromApi: true };
  } catch {
    return { vacantes: getVacantes(), fromApi: false };
  }
}

export async function fetchVacanteById(
  id: string
): Promise<VacanteConCoincidencia | null> {
  try {
    const headers = authHeaders();
    const [detailRes, matchRes] = await Promise.all([
      fetch(`${API_URL}/vacantes/${encodeURIComponent(id)}`, {
        headers,
        cache: 'no-store',
      }),
      fetch(`${API_URL}/vacantes/${encodeURIComponent(id)}/coincidencia`, {
        headers,
        cache: 'no-store',
      }).catch(() => null),
    ]);

    if (detailRes.status === 404) return null;
    if (!detailRes.ok) {
      return getVacanteById(id) ?? null;
    }

    const detail = (await detailRes.json()) as VacanteApiItem;
    const match =
      matchRes && matchRes.ok
        ? ((await matchRes.json()) as CoincidenciaApi)
        : null;

    return mapVacanteBase(detail, match);
  } catch {
    return getVacanteById(id) ?? null;
  }
}

export async function marcarBrechaIncorrecta(
  gapId: string,
  incorrecta = true
): Promise<{ id: string; estado: EstadoGap; marcado_incorrecto: boolean } | null> {
  try {
    const res = await fetch(
      `${API_URL}/coincidencias/brechas/${encodeURIComponent(gapId)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({ incorrecta }),
      }
    );
    if (!res.ok) return null;
    return (await res.json()) as {
      id: string;
      estado: EstadoGap;
      marcado_incorrecto: boolean;
    };
  } catch {
    return null;
  }
}

export function getVacantes(): VacanteConCoincidencia[] {
  return [...mockVacantes].sort(
    (a, b) => b.coincidencia.porcentaje - a.coincidencia.porcentaje
  );
}

export function getVacanteById(id: string): VacanteConCoincidencia | undefined {
  return mockVacantes.find((v) => v.id === id);
}
