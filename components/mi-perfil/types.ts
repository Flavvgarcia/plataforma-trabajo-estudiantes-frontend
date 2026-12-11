export type EstudioNivel =
  | "bachillerato"
  | "tsu"
  | "licenciatura"
  | "ingenieria"
  | "maestria"
  | "doctorado"
  | "curso";

export type ExperienciaTipo =
  | "empleo"
  | "residencia"
  | "practicas"
  | "proyecto"
  | "voluntariado";

export type DatoOrigen = "manual" | "extraido_cv" | string;

export interface EstudioItem {
  id: string;
  institucion: string;
  titulo: string | null;
  nivel: EstudioNivel | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  en_curso: boolean;
  origen?: DatoOrigen;
}

export interface EstudioPayload {
  institucion: string;
  titulo: string | null;
  nivel: EstudioNivel | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  en_curso: boolean;
}

export interface ExperienciaItem {
  id: string;
  organizacion: string;
  puesto: string | null;
  tipo: ExperienciaTipo;
  descripcion: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  origen?: DatoOrigen;
}

export interface ExperienciaPayload {
  organizacion: string;
  puesto: string | null;
  tipo: ExperienciaTipo;
  descripcion: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
}

export interface HabilidadItem {
  id: string;
  nombre: string;
  categoria: string;
  nivel: number | null;
  nivel_texto: string | null;
  evidencia: string | null;
  origen?: DatoOrigen;
}

export interface CatalogHabilidad {
  id: string;
  nombre: string;
  categoria: "tecnica" | "blanda" | "herramienta" | "idioma";
}

export interface InsigniaBackendItem {
  id: string;
  codigo_verificacion?: string;
  resultado?: number;
  publica?: boolean;
  emitida_en?: string;
  habilidad?: string | null;
  curso?: string | null;
  habilidad_nombre?: string;
  curso_titulo?: string;
  [key: string]: unknown;
}

export interface VisibilidadSettings {
  resumen: boolean;
  datos_academicos: boolean;
  estudios: boolean;
  experiencias: boolean;
  habilidades: boolean;
  idiomas: boolean;
  insignias: boolean;
  /** Comparte su correo con las empresas donde es candidato y acepta invitaciones. */
  contacto: boolean;
}

export interface CvArchivoItem {
  id: string;
  nombre_original: string;
  formato: string;
  tamano_bytes: number;
  hash_sha256: string;
  es_actual: boolean;
  subido_en: string;
}

export interface CvExtraidoResumen {
  habilidades: number;
  idiomas: number;
  estudios: number;
  experiencias: number;
}

export interface CambiosPerfilPayload {
  resumen?: string | null;
  institucion?: string | null;
  carrera?: string | null;
  semestre?: number | null;
  es_egresado?: boolean | null;
  fecha_nacimiento?: string | null;
  datos_revisados?: boolean | null;
}

export interface StudentProfile {
  perfil_id: string;
  nombre: string | null;
  correo: string | null;
  resumen: string | null;
  datos_revisados: boolean;
  institucion: string | null;
  carrera: string | null;
  semestre: number | null;
  es_egresado: boolean;
  fecha_nacimiento: string | null;
  actualizado_en: string | null;
  visibilidad: VisibilidadSettings;
  estudios: EstudioItem[];
  experiencias: ExperienciaItem[];
  habilidades: HabilidadItem[];
  idiomas: HabilidadItem[];
  insignias: InsigniaBackendItem[];
}

export type ProfileErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "UNSUPPORTED_MEDIA"
  | "PAYLOAD_TOO_LARGE"
  | "MISSING_API_URL"
  | "NETWORK_ERROR"
  | "UNKNOWN_ERROR";

export const EMPTY_VISIBILIDAD: VisibilidadSettings = {
  resumen: true,
  datos_academicos: true,
  estudios: true,
  experiencias: true,
  habilidades: true,
  idiomas: true,
  insignias: true,
  contacto: false,
};

export const EMPTY_PROFILE: StudentProfile = {
  perfil_id: "",
  nombre: null,
  correo: null,
  resumen: null,
  datos_revisados: false,
  institucion: null,
  carrera: null,
  semestre: null,
  es_egresado: false,
  fecha_nacimiento: null,
  actualizado_en: null,
  visibilidad: EMPTY_VISIBILIDAD,
  estudios: [],
  experiencias: [],
  habilidades: [],
  idiomas: [],
  insignias: [],
};

export const NIVEL_ESTUDIO_LABELS: Record<EstudioNivel, string> = {
  bachillerato: "Bachillerato",
  tsu: "TSU",
  licenciatura: "Licenciatura",
  ingenieria: "Ingeniería",
  maestria: "Maestría",
  doctorado: "Doctorado",
  curso: "Curso",
};

export const TIPO_EXPERIENCIA_LABELS: Record<ExperienciaTipo, string> = {
  empleo: "Empleo",
  residencia: "Residencia",
  practicas: "Prácticas",
  proyecto: "Proyecto",
  voluntariado: "Voluntariado",
};

export const MCER_LEVELS: { value: number; label: string }[] = [
  { value: 1, label: "A1" },
  { value: 2, label: "A2" },
  { value: 3, label: "B1" },
  { value: 4, label: "B2" },
  { value: 5, label: "C1" },
  { value: 6, label: "C2" },
];

export const SKILL_LEVELS: { value: number; label: string }[] = [
  { value: 1, label: "1 · Básico" },
  { value: 2, label: "2 · Intermedio" },
  { value: 3, label: "3 · Avanzado" },
  { value: 4, label: "4 · Profesional" },
  { value: 5, label: "5 · Experto" },
];
