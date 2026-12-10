/** Vacantes de la empresa tal como las maneja el backend (`/empresa/vacantes`). */

export type ModalidadVacante = 'remoto' | 'hibrido' | 'presencial';
export type TipoVacante = 'residencia' | 'practicas' | 'primer_empleo';
export type EstadoVacante = 'vigente' | 'pausada' | 'vencida' | 'retirada';

export interface HabilidadVacante {
  id: string;
  nombre: string;
  obligatoria: boolean;
}

export interface EmpresaVacante {
  id: string;
  titulo: string;
  resumen: string;
  descripcion: string;
  enlaceAplicar: string;
  ciudad: string;
  estadoMx: string;
  modalidad: ModalidadVacante;
  tipo: TipoVacante;
  carreras: string[];
  estado: EstadoVacante;
  publicadaEn: string;
  /** AAAA-MM-DD o cadena vacía. */
  venceEn: string;
  habilidades: HabilidadVacante[];
}

export const MODALIDAD_LABELS: Record<ModalidadVacante, string> = {
  remoto: 'Remoto',
  hibrido: 'Híbrido',
  presencial: 'Presencial',
};

export const TIPO_LABELS: Record<TipoVacante, string> = {
  residencia: 'Residencia',
  practicas: 'Prácticas',
  primer_empleo: 'Primer empleo',
};

export const ESTADO_META: Record<EstadoVacante, { label: string; className: string }> = {
  vigente: { label: 'Activa', className: 'bg-[#E9F7EF] text-[#15803D]' },
  pausada: { label: 'Pausada', className: 'bg-[#EEEDFC] text-[#4A4A68]' },
  vencida: { label: 'Vencida', className: 'bg-[#FEF6EB] text-[#B45309]' },
  retirada: { label: 'Retirada', className: 'bg-[#FEE2E2] text-[#B91C1C]' },
};

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function formatVacanteDate(isoDate: string, includeYear = false): string {
  if (!isoDate) return 'Sin fecha';
  const [year, monthStr, dayStr] = isoDate.slice(0, 10).split('-');
  const monthIdx = Number(monthStr) - 1;
  if (!year || monthIdx < 0 || monthIdx > 11 || !dayStr) return isoDate;
  const fecha = `${dayStr.padStart(2, '0')} ${MESES[monthIdx]}`;
  return includeYear ? `${fecha} ${year}` : fecha;
}

export function ubicacionTexto(v: Pick<EmpresaVacante, 'modalidad' | 'ciudad' | 'estadoMx'>): string {
  if (v.modalidad === 'remoto') return 'Remoto';
  return [v.ciudad, v.estadoMx].filter(Boolean).join(', ') || 'Sin ubicación';
}

export function formatUbicacionCorta(v: Pick<EmpresaVacante, 'modalidad' | 'ciudad'>): string {
  if (v.modalidad === 'remoto') return 'Remoto';
  return `${v.ciudad || 'Sin ciudad'} · ${MODALIDAD_LABELS[v.modalidad]}`;
}
