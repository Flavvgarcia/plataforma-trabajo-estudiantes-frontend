import { apiJson, ApiError, cuerpoJson } from '@/lib/api';
import type {
  EmpresaVacante,
  EstadoVacante,
  HabilidadVacante,
  ModalidadVacante,
  TipoVacante,
} from './modelo';

interface VacanteApi {
  id: string;
  titulo: string;
  resumen: string | null;
  descripcion: string | null;
  enlace_aplicar: string;
  estado_mx: string | null;
  ciudad: string | null;
  modalidad: ModalidadVacante;
  tipo: TipoVacante;
  carreras: string[] | null;
  estado: EstadoVacante;
  publicada_en: string;
  vence_en: string | null;
  habilidades?: Array<{ id: string; nombre: string; obligatoria?: boolean }>;
}

interface HabilidadCatalogo {
  id: string;
  nombre: string;
}

function mapVacante(raw: VacanteApi): EmpresaVacante {
  return {
    id: raw.id,
    titulo: raw.titulo,
    resumen: raw.resumen ?? '',
    descripcion: raw.descripcion ?? '',
    enlaceAplicar: raw.enlace_aplicar,
    ciudad: raw.ciudad ?? '',
    estadoMx: raw.estado_mx ?? '',
    modalidad: raw.modalidad,
    tipo: raw.tipo,
    carreras: raw.carreras ?? [],
    estado: raw.estado,
    publicadaEn: raw.publicada_en,
    venceEn: raw.vence_en ? raw.vence_en.slice(0, 10) : '',
    habilidades: (raw.habilidades ?? []).map((h) => ({
      id: h.id,
      nombre: h.nombre,
      obligatoria: h.obligatoria ?? true,
    })),
  };
}

/** Vacantes publicadas por la empresa de la cuenta. */
export async function listarEmpresaVacantes(): Promise<EmpresaVacante[]> {
  const data = await apiJson<VacanteApi[]>('/empresa/vacantes', {}, 'No se pudieron cargar tus vacantes.');
  return data.map(mapVacante);
}

/** Detalle de una vacante propia en cualquier estado, con habilidades. `null` si no existe. */
export async function obtenerDetalleEmpresaVacante(id: string): Promise<EmpresaVacante | null> {
  try {
    return mapVacante(await apiJson<VacanteApi>(`/empresa/vacantes/${encodeURIComponent(id)}`));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Busca en el catálogo una habilidad por nombre exacto (o alias). */
export async function buscarHabilidad(nombre: string): Promise<HabilidadCatalogo | null> {
  const lista = await apiJson<HabilidadCatalogo[]>(
    `/habilidades?q=${encodeURIComponent(nombre)}&limite=5`
  );
  const buscado = nombre.trim().toLowerCase();
  return lista.find((h) => h.nombre.toLowerCase() === buscado) ?? lista[0] ?? null;
}

/** Sugerencias del catálogo para autocompletar. */
export async function sugerirHabilidades(texto: string): Promise<HabilidadCatalogo[]> {
  if (!texto.trim()) return [];
  return apiJson<HabilidadCatalogo[]>(`/habilidades?q=${encodeURIComponent(texto)}&limite=8`);
}

export interface GuardarVacanteInput {
  titulo: string;
  ciudad: string;
  estadoMx: string;
  modalidad: ModalidadVacante;
  tipo: TipoVacante;
  venceEn: string;
  descripcion: string;
  enlaceAplicar: string;
  carreras: string[];
  habilidades: HabilidadVacante[];
}

/** Publica o edita. Lanza `ApiError` con el mensaje del backend si no se pudo. */
export async function guardarEmpresaVacante(
  mode: 'create' | 'edit',
  input: GuardarVacanteInput,
  vacanteId?: string
): Promise<EmpresaVacante> {
  const remoto = input.modalidad === 'remoto';
  const descripcion = input.descripcion.trim();
  const body = {
    titulo: input.titulo.trim(),
    resumen: descripcion ? descripcion.slice(0, 480) : null,
    descripcion: descripcion || null,
    enlace_aplicar: input.enlaceAplicar.trim(),
    ciudad: remoto ? null : input.ciudad.trim() || null,
    estado_mx: remoto ? null : input.estadoMx.trim() || null,
    modalidad: input.modalidad,
    tipo: input.tipo,
    carreras: input.carreras,
    vence_en: input.venceEn ? `${input.venceEn}T23:59:59` : null,
    habilidades: input.habilidades.map((h) => ({
      habilidad_id: h.id,
      obligatoria: h.obligatoria,
      peso: h.obligatoria ? 4 : 2,
    })),
  };
  const editar = mode === 'edit' && vacanteId;
  const ruta = editar ? `/empresa/vacantes/${encodeURIComponent(vacanteId)}` : '/empresa/vacantes';
  const data = await apiJson<VacanteApi>(
    ruta,
    cuerpoJson(body, editar ? 'PUT' : 'POST'),
    'No se pudo guardar la vacante.'
  );
  return mapVacante(data);
}

/** Pausar (`pausada`), reanudar (`vigente`) o retirar (`retirada`, definitivo). */
export async function cambiarEstadoEmpresaVacante(
  vacanteId: string,
  estado: Exclude<EstadoVacante, 'vencida'>
): Promise<EmpresaVacante> {
  const data = await apiJson<VacanteApi>(
    `/empresa/vacantes/${encodeURIComponent(vacanteId)}/estado`,
    cuerpoJson({ estado }, 'PATCH'),
    'No se pudo cambiar el estado de la vacante.'
  );
  return mapVacante(data);
}

export { ApiError };
