/**
 * Tipos de la sección Empresas (estudiante).
 * Los `*Api` son tal cual los devuelve el backend (app/modulos/empresas).
 */
export interface CategoriaRating {
  label: string;
  value: number;
}

export interface OpcionEmpresa {
  valor: string;
  etiqueta: string;
}

export interface PromediosApi {
  clima_laboral: number | null;
  estabilidad: number | null;
  crecimiento: number | null;
  trato_proceso: number | null;
}

/** Elemento de GET /empresas. Calificación y promedios son null si no hay reseñas. */
export interface EmpresaApi {
  id: string;
  nombre: string;
  sitio_web: string | null;
  ubicacion: string | null;
  verificada: boolean;
  num_resenas: number;
  calificacion: number | null;
  promedios: PromediosApi;
  vacantes_vigentes: number;
  sector?: string | null;
  sector_texto?: string | null;
  tamano?: string | null;
  tamano_texto?: string | null;
  logo_url?: string | null;
}

export interface ListaEmpresasApi {
  total: number;
  pagina: number;
  por_pagina: number;
  empresas: EmpresaApi[];
}

/** GET /empresas/{id} */
export interface EmpresaDetalleApi extends EmpresaApi {
  descripcion: string | null;
  vacantes: { id: string; titulo: string }[];
}

/** Elemento de GET /empresas/{id}/resenas y de GET /resenas/mias. */
export interface ResenaApi {
  id: string;
  empresa_id: string;
  clima_laboral: number;
  estabilidad: number;
  crecimiento: number;
  trato_proceso: number;
  promedio: number;
  comentario: string | null;
  verificada: boolean;
  estado: string;
  creado_en: string;
  autor: string;
  es_mia: boolean;
}

export interface ListaResenasApi {
  total: number;
  pagina: number;
  por_pagina: number;
  resenas: ResenaApi[];
}

/** Cuerpo de POST /empresas/{id}/resenas: cada categoría del 1 al 5. */
export interface NuevaResena {
  clima_laboral: number;
  estabilidad: number;
  crecimiento: number;
  trato_proceso: number;
  comentario?: string;
}

// ----- Modelos que usa la vista -----
export interface EmpresaVista {
  id: string;
  nombre: string;
  /** Etiqueta del sector (p. ej. «Tecnología y software»). */
  sector?: string;
  /** Etiqueta del tamaño (p. ej. «Pequeña (11 a 50 empleados)»). */
  tamano?: string;
  /** URL del logo por el proxy, o null si no tiene. */
  logoUrl: string | null;
  ubicacion: string | null;
  verificada: boolean;
  calificacion: number | null;
  totalResenas: number;
  categorias: CategoriaRating[];
  vacantesVigentes?: number;
  descripcion?: string | null;
  sitioWeb?: string | null;
  /** Solo en el detalle: vacantes vigentes de la empresa. */
  vacantes?: { id: string; titulo: string }[];
}

export interface ResenaVista {
  id: string;
  autor: string;
  rating: number;
  comentario: string | null;
  verificada: boolean;
  creadoEn: string | null;
  esMia: boolean;
  calificaciones: Omit<NuevaResena, "comentario">;
}

/** Pregunta de un moderador sobre una reseña propia. */
export interface Aclaracion {
  reporteId: string;
  resenaId: string;
  empresa: string;
  comentario: string | null;
  pregunta: string;
  respuesta: string | null;
}

