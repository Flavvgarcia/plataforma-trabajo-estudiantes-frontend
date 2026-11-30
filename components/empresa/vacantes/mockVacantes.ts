export type ModalidadVacante = 'remoto' | 'hibrido' | 'presencial';
export type TipoVacante = 'residencia' | 'primer_empleo';
export type EstadoVacante =
  | 'activa'
  | 'pausada'
  | 'vencida'
  | 'borrador'
  | 'cerrada';

export interface CandidatoMatch {
  id: string;
  iniciales: string;
  nombre: string;
  carrera: string;
  match: number;
  compartio: 'Perfil completo' | 'Solo habilidades';
}

export interface EmpresaVacante {
  id: string;
  titulo: string;
  tituloDetalle: string;
  ubicacion: string;
  modalidad: ModalidadVacante;
  tipo: TipoVacante;
  estado: EstadoVacante;
  sueldoMin: number;
  sueldoMax: number;
  fechaCierre: string; // YYYY-MM-DD
  descripcion: string;
  habilidades: string[];
  candidatosCount: number;
  matchPromedio: number;
  vistas: number;
  guardados: number;
  candidatos: CandidatoMatch[];
}

export const MODALIDAD_LABELS: Record<ModalidadVacante, string> = {
  remoto: 'Remoto',
  hibrido: 'Híbrido',
  presencial: 'Presencial',
};

export const TIPO_LABELS: Record<TipoVacante, string> = {
  residencia: 'Residencia',
  primer_empleo: 'Primer empleo',
};

export const ESTADO_META: Record<
  EstadoVacante,
  { label: string; className: string }
> = {
  activa: {
    label: 'Activa',
    className: 'bg-[#E9F7EF] text-[#15803D]',
  },
  pausada: {
    label: 'Pausada',
    className: 'bg-[#EEEDFC] text-[#4A4A68]',
  },
  vencida: {
    label: 'Vencida',
    className: 'bg-[#FEF6EB] text-[#B45309]',
  },
  borrador: {
    label: 'Borrador',
    className: 'bg-[#F3F4F6] text-[#4B5563]',
  },
  cerrada: {
    label: 'Cerrada',
    className: 'bg-[#FEE2E2] text-[#B91C1C]',
  },
};

export const EMPRESA_PROFILE = {
  iniciales: 'NS',
  nombre: 'Nova Software',
  estado: 'Empresa verificada',
};

export const MOCK_VACANTES: EmpresaVacante[] = [
  {
    id: 'frontend-jr',
    titulo: 'Frontend Jr.',
    tituloDetalle: 'Desarrollador/a Frontend Jr.',
    ubicacion: 'Morelia, Mich.',
    modalidad: 'hibrido',
    tipo: 'primer_empleo',
    estado: 'activa',
    sueldoMin: 12000,
    sueldoMax: 15000,
    fechaCierre: '2026-11-30',
    descripcion:
      'Construye interfaces accesibles en React y TypeScript junto al equipo de producto para la plataforma web de clientes.',
    habilidades: ['React', 'TypeScript', 'JavaScript', 'Git'],
    candidatosCount: 14,
    matchPromedio: 78,
    vistas: 320,
    guardados: 18,
    candidatos: [
      {
        id: 'cand-1',
        iniciales: 'MF',
        nombre: 'María F. López',
        carrera: 'Ing. en Sistemas',
        match: 92,
        compartio: 'Perfil completo',
      },
      {
        id: 'cand-2',
        iniciales: 'JR',
        nombre: 'José Ramírez',
        carrera: 'Ing. en Software',
        match: 81,
        compartio: 'Solo habilidades',
      },
      {
        id: 'cand-3',
        iniciales: 'AT',
        nombre: 'Ana Torres',
        carrera: 'Ing. en Datos',
        match: 74,
        compartio: 'Solo habilidades',
      },
      {
        id: 'cand-4',
        iniciales: 'LP',
        nombre: 'Luis Pérez',
        carrera: 'Ing. en Sistemas',
        match: 68,
        compartio: 'Perfil completo',
      },
    ],
  },
  {
    id: 'analista-datos',
    titulo: 'Analista de Datos',
    tituloDetalle: 'Analista de Datos Jr.',
    ubicacion: 'Remoto',
    modalidad: 'remoto',
    tipo: 'primer_empleo',
    estado: 'activa',
    sueldoMin: 13000,
    sueldoMax: 17000,
    fechaCierre: '2026-12-12',
    descripcion:
      'Crea tableros operativos, consultas SQL y reportes semanales para apoyar decisiones de negocio.',
    habilidades: ['SQL', 'Python', 'Power BI', 'Excel'],
    candidatosCount: 9,
    matchPromedio: 72,
    vistas: 215,
    guardados: 12,
    candidatos: [
      {
        id: 'cand-5',
        iniciales: 'AT',
        nombre: 'Ana Torres',
        carrera: 'Ing. en Datos',
        match: 89,
        compartio: 'Perfil completo',
      },
      {
        id: 'cand-6',
        iniciales: 'CM',
        nombre: 'Carlos Méndez',
        carrera: 'Ing. en Sistemas',
        match: 76,
        compartio: 'Solo habilidades',
      },
    ],
  },
  {
    id: 'soporte-ti',
    titulo: 'Soporte TI',
    tituloDetalle: 'Residente de Soporte TI',
    ubicacion: 'Uruapan, Mich.',
    modalidad: 'presencial',
    tipo: 'residencia',
    estado: 'activa',
    sueldoMin: 6000,
    sueldoMax: 8000,
    fechaCierre: '2026-12-15',
    descripcion:
      'Atiende incidencias de red, mantenimiento preventivo de equipos y soporte a usuarios internos.',
    habilidades: ['Redes', 'Linux', 'Windows Server', 'Helpdesk'],
    candidatosCount: 6,
    matchPromedio: 61,
    vistas: 148,
    guardados: 7,
    candidatos: [
      {
        id: 'cand-7',
        iniciales: 'DG',
        nombre: 'Diego García',
        carrera: 'Ing. en TICs',
        match: 73,
        compartio: 'Perfil completo',
      },
    ],
  },
  {
    id: 'disenador-ux',
    titulo: 'Diseñador UX',
    tituloDetalle: 'Diseñador/a UX/UI Jr.',
    ubicacion: 'Morelia, Mich.',
    modalidad: 'hibrido',
    tipo: 'primer_empleo',
    estado: 'vencida',
    sueldoMin: 11000,
    sueldoMax: 14500,
    fechaCierre: '2026-11-01',
    descripcion:
      'Diseña flujos de usuario, prototipos interactivos en Figma y pruebas de usabilidad con estudiantes.',
    habilidades: ['Figma', 'Prototipado', 'Design Systems', 'UX Research'],
    candidatosCount: 9,
    matchPromedio: 70,
    vistas: 264,
    guardados: 15,
    candidatos: [
      {
        id: 'cand-8',
        iniciales: 'SR',
        nombre: 'Sofía Ruiz',
        carrera: 'Diseño Digital',
        match: 84,
        compartio: 'Perfil completo',
      },
    ],
  },
  {
    id: 'qa-jr',
    titulo: 'QA Jr.',
    tituloDetalle: 'Ingeniero/a QA Jr.',
    ubicacion: 'Remoto',
    modalidad: 'remoto',
    tipo: 'primer_empleo',
    estado: 'pausada',
    sueldoMin: 10500,
    sueldoMax: 13500,
    fechaCierre: '2026-12-20',
    descripcion:
      'Elabora casos de prueba funcionales, reporta bugs reproducibles y automatiza flujos críticos.',
    habilidades: ['Playwright', 'Testing manual', 'Postman', 'Git'],
    candidatosCount: 3,
    matchPromedio: 66,
    vistas: 112,
    guardados: 6,
    candidatos: [
      {
        id: 'cand-9',
        iniciales: 'LP',
        nombre: 'Luis Pérez',
        carrera: 'Ing. en Sistemas',
        match: 71,
        compartio: 'Solo habilidades',
      },
    ],
  },
  {
    id: 'marketing-digital',
    titulo: 'Marketing digital',
    tituloDetalle: 'Residente de Marketing Digital',
    ubicacion: 'Morelia, Mich.',
    modalidad: 'hibrido',
    tipo: 'residencia',
    estado: 'activa',
    sueldoMin: 5500,
    sueldoMax: 7500,
    fechaCierre: '2026-12-10',
    descripcion:
      'Gestiona campañas en redes, analiza métricas de conversión y redacta contenido para lanzamientos.',
    habilidades: ['SEO', 'Meta Ads', 'Google Analytics', 'Copywriting'],
    candidatosCount: 5,
    matchPromedio: 58,
    vistas: 130,
    guardados: 9,
    candidatos: [
      {
        id: 'cand-10',
        iniciales: 'VM',
        nombre: 'Valeria Morales',
        carrera: 'Lic. en Administración',
        match: 69,
        compartio: 'Perfil completo',
      },
    ],
  },
];

// shortcut: persistencia en localStorage mientras se conecta la API de vacantes de empresa
const STORAGE_KEY = 'talented:empresa-vacantes:v1';

export function loadEmpresaVacantes(): EmpresaVacante[] {
  if (typeof window === 'undefined') return MOCK_VACANTES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return MOCK_VACANTES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : MOCK_VACANTES;
  } catch {
    return MOCK_VACANTES;
  }
}

export function saveEmpresaVacantes(vacantes: EmpresaVacante[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(vacantes));
  } catch {
    // Ignore storage quota errors in restricted browsers.
  }
}

const MONTHS_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

export function formatVacanteDate(
  isoDate: string,
  includeYear = false
): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, monthStr, dayStr] = parts;
  const monthIdx = Number(monthStr) - 1;
  if (monthIdx < 0 || monthIdx > 11) return isoDate;
  const day = dayStr.padStart(2, '0');
  return includeYear
    ? `${day} ${MONTHS_SHORT[monthIdx]} ${year}`
    : `${day} ${MONTHS_SHORT[monthIdx]}`;
}

export function formatSalaryRange(min: number, max: number): string {
  const fmt = (n: number) => `$${n.toLocaleString('es-MX')}`;
  if (!min && !max) return 'Por definir';
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  return fmt(min || max);
}

export function formatUbicacionCorta(vacante: {
  ubicacion: string;
  modalidad: ModalidadVacante;
}): string {
  if (vacante.modalidad === 'remoto') return 'Remoto';
  const ciudad = vacante.ubicacion.split(',')[0]?.trim() || vacante.ubicacion;
  return `${ciudad} · ${MODALIDAD_LABELS[vacante.modalidad]}`;
}
