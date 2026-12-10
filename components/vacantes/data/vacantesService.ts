import { apiFetch, apiJson, ApiError, cuerpoJson } from '@/lib/api';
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

const ESTADOS_MX = [
  'aguascalientes', 'baja california', 'baja california sur', 'campeche', 'chiapas', 'chihuahua',
  'ciudad de mexico', 'cdmx', 'coahuila', 'colima', 'durango', 'estado de mexico', 'guanajuato',
  'guerrero', 'hidalgo', 'jalisco', 'mexico', 'michoacan', 'morelos', 'nayarit', 'nuevo leon',
  'oaxaca', 'puebla', 'queretaro', 'quintana roo', 'san luis potosi', 'sinaloa', 'sonora',
  'tabasco', 'tamaulipas', 'tlaxcala', 'veracruz', 'yucatan', 'zacatecas',
];

function sinAcentos(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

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
    cursos_sugeridos?: Array<{
      curso_id_externo: string;
      titulo: string;
      nivel_acreditado: number | null;
    }>;
  }>;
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
        cursos_sugeridos: (b.cursos_sugeridos ?? []).map((c) => ({
          id_externo: c.curso_id_externo,
          titulo: c.titulo,
        })),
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

export interface FiltrosVacantes {
  q?: string;
  ubicacion?: string;
  modalidad?: Modalidad;
  tipo?: TipoVacante;
}

export interface PaginaVacantes {
  vacantes: VacanteConCoincidencia[];
  total: number;
  pagina: number;
  porPagina: number;
}

export const VACANTES_POR_PAGINA = 20;

/** Vacantes vigentes con los filtros del backend, ordenadas por coincidencia. */
export async function fetchVacantes(
  filtros: FiltrosVacantes = {},
  pagina = 1,
  signal?: AbortSignal
): Promise<PaginaVacantes> {
  const params = new URLSearchParams({
    ordenar: 'coincidencia',
    pagina: String(pagina),
    por_pagina: String(VACANTES_POR_PAGINA),
  });
  if (filtros.q?.trim()) params.set('q', filtros.q.trim());
  if (filtros.modalidad) params.set('modalidad', filtros.modalidad);
  if (filtros.tipo) params.set('tipo', filtros.tipo);
  const ubicacion = filtros.ubicacion?.trim();
  if (ubicacion) {
    // Un solo campo de ubicación: si es un estado se filtra por estado; si no, por ciudad.
    params.set(ESTADOS_MX.includes(sinAcentos(ubicacion)) ? 'estado_mx' : 'ciudad', ubicacion);
  }
  const data = await apiJson<{
    total: number;
    pagina: number;
    por_pagina: number;
    vacantes: VacanteApiItem[];
  }>(`/vacantes?${params}`, { signal }, 'No se pudieron cargar las vacantes.');
  return {
    vacantes: data.vacantes.map((v) => mapVacanteBase(v)),
    total: data.total,
    pagina: data.pagina,
    porPagina: data.por_pagina,
  };
}

/** Las vacantes con mayor coincidencia con el perfil del estudiante. */
export async function fetchRecomendadas(limite = 3, minimo = 40): Promise<VacanteConCoincidencia[]> {
  const data = await apiJson<VacanteApiItem[]>(
    `/coincidencias/recomendadas?limite=${limite}&minimo=${minimo}`,
    {},
    'No se pudieron cargar tus recomendaciones.'
  );
  return data.map((v) => mapVacanteBase(v));
}

/** Detalle con coincidencia y brechas. `null` si la vacante no existe. */
export async function fetchVacanteById(
  id: string
): Promise<VacanteConCoincidencia | null> {
  const ruta = `/vacantes/${encodeURIComponent(id)}`;
  const [detalle, coincidencia] = await Promise.all([
    apiFetch(ruta),
    apiFetch(`${ruta}/coincidencia`).catch(() => null),
  ]);
  if (detalle.status === 404) return null;
  if (!detalle.ok) throw new ApiError('No se pudo cargar la vacante.', detalle.status);
  const datos = (await detalle.json()) as VacanteApiItem;
  const match = coincidencia && coincidencia.ok ? ((await coincidencia.json()) as CoincidenciaApi) : null;
  return mapVacanteBase(datos, match);
}

export async function marcarBrechaIncorrecta(
  gapId: string,
  incorrecta = true
): Promise<{ id: string; estado: EstadoGap; marcado_incorrecto: boolean } | null> {
  try {
    const res = await apiFetch(
      `/coincidencias/brechas/${encodeURIComponent(gapId)}`,
      cuerpoJson({ incorrecta }, 'PATCH')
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
