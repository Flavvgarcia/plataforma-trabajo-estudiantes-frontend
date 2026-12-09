/**
 * Tipos de la sección Empresas (estudiante).
 * Los `*Api` son tal cual los devuelve el backend (app/modulos/empresas).
 */
import type { CategoriaRating, FuenteExterna } from "./empresas";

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
  /** Solo en los datos de ejemplo; el backend no tiene sector. */
  sector?: string;
  ubicacion: string | null;
  verificada: boolean;
  calificacion: number | null;
  totalResenas: number;
  categorias: CategoriaRating[];
  vacantesVigentes?: number;
  descripcion?: string | null;
  /** Solo en los datos de ejemplo; el backend no tiene fuentes externas. */
  fuenteExterna?: FuenteExterna;
}

export interface ResenaVista {
  id: string;
  autor: string;
  rating: number;
  comentario: string | null;
  verificada: boolean;
  creadoEn: string | null;
  esMia: boolean;
}

export type Origen = "api" | "demo";
