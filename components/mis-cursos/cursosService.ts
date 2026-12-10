import { apiJson } from "@/lib/api";

export interface Leccion {
  titulo: string;
  duracionMin: number | null;
  embedUrl: string | null;
  videoUrl: string | null;
}

export interface CursoResumen {
  idExterno: string;
  titulo: string;
  descripcion: string | null;
  habilidad: string;
  nivel: number | null;
  calificacionMinima: number;
  generadoPorIa: boolean;
  duracionTotalMin: number | null;
  numLecciones: number;
  tieneVideo: boolean;
}

export interface CursoDetalle extends Omit<CursoResumen, "numLecciones" | "tieneVideo"> {
  videoEmbedUrl: string | null;
  lecciones: Leccion[];
}

interface CursoApi {
  id_externo: string;
  titulo: string;
  descripcion: string | null;
  habilidad: string;
  nivel_acreditado: number | null;
  calificacion_minima: number;
  generado_por_ia: boolean;
  duracion_total_min: number | null;
  video_embed_url: string | null;
  num_lecciones?: number;
  tiene_video?: boolean;
  lecciones?: Array<{ titulo: string; duracion_min: number | null; embed_url: string | null; video_url: string | null }>;
}

function base(c: CursoApi) {
  return {
    idExterno: c.id_externo,
    titulo: c.titulo,
    descripcion: c.descripcion,
    habilidad: c.habilidad,
    nivel: c.nivel_acreditado,
    calificacionMinima: c.calificacion_minima,
    generadoPorIa: c.generado_por_ia,
    duracionTotalMin: c.duracion_total_min,
  };
}

/** Cursos activos del servicio de cursos con IA. */
export async function listarCursos(signal?: AbortSignal): Promise<CursoResumen[]> {
  const datos = await apiJson<CursoApi[]>("/cursos", { signal }, "No se pudieron cargar los cursos.");
  return datos.map((c) => ({ ...base(c), numLecciones: c.num_lecciones ?? 0, tieneVideo: Boolean(c.tiene_video) }));
}

/** Curso con su video principal y lecciones. `null` si no existe o ya no está activo. */
export async function verCurso(idExterno: string, signal?: AbortSignal): Promise<CursoDetalle | null> {
  try {
    const c = await apiJson<CursoApi>(`/cursos/${encodeURIComponent(idExterno)}`, { signal }, "No se pudo cargar el curso.");
    return {
      ...base(c),
      videoEmbedUrl: c.video_embed_url,
      lecciones: (c.lecciones ?? []).map((l) => ({
        titulo: l.titulo,
        duracionMin: l.duracion_min,
        embedUrl: l.embed_url,
        videoUrl: l.video_url,
      })),
    };
  } catch (error) {
    if (error instanceof Error && "status" in error && (error as { status: number }).status === 404) return null;
    throw error;
  }
}

/** Nivel que acredita el curso (1 a 5; en idiomas 1 = A1 … 6 = C2). */
export function textoNivel(nivel: number | null): string {
  return nivel ? `Nivel ${nivel}` : "Sin nivel";
}
