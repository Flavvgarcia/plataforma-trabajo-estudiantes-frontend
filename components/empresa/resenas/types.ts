/**
 * Tipos de Empresa > Reseñas.
 * Los `*Api` son tal cual los devuelve el backend (app/modulos/empresas).
 */

/** GET /empresa/perfil (solo se usan estos campos). */
export interface MiEmpresaApi {
  id: string;
  nombre: string;
}

/** GET /empresas/{id}: promedios de las reseñas publicadas (null si no hay reseñas). */
export interface ResumenEmpresaApi {
  id: string;
  nombre: string;
  num_resenas: number;
  calificacion: number | null;
  promedios: {
    clima_laboral: number | null;
    estabilidad: number | null;
    crecimiento: number | null;
    trato_proceso: number | null;
  };
}

/** Elemento de GET /empresas/{id}/resenas. El autor es anónimo ("Estudiante de {carrera}"). */
export interface ResenaApi {
  id: string;
  empresa_id: string;
  empresa: string;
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

/** Elemento de GET /resenas/reportes/mios. */
export interface MiReporteApi {
  id: string;
  resena_id: string;
  estado: string;
}

/** Categorías que acepta POST /resenas/{id}/reportes. */
export type CategoriaReporte = "ofensiva" | "falsa" | "datos_personales" | "spam" | "otro";

// ----- Modelos que usa la vista -----
export interface CategoriaCalificacion {
  label: string;
  value: number | null;
}

export interface CalificacionEmpresa {
  id: string;
  nombre: string;
  calificacion: number | null;
  totalResenas: number;
  categorias: CategoriaCalificacion[];
}

export interface ResenaEmpresa {
  id: string;
  autor: string;
  rating: number;
  comentario: string | null;
  verificada: boolean;
  creadoEn: string | null;
}

export type Origen = "api" | "demo";
