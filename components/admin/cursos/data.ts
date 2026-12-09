export const courseStatuses = {
  activo: "Activo",
  retirado: "Retirado",
} as const;

export type CourseStatus = keyof typeof courseStatuses;

export interface Course {
  id: string;
  id_externo: string;
  titulo: string;
  descripcion: string | null;
  habilidad: string;
  estado: CourseStatus;
  generado_por_ia: boolean;
  calificacion_minima: number;
  num_lecciones: number;
  duracion_total_min: number | null;
  insignias_emitidas: number;
  resultado_promedio: number | null;
}

export interface CourseDetail {
  video_embed_url: string | null;
  lecciones: Array<{
    titulo: string;
    embed_url: string | null;
    duracion_min: number | null;
  }>;
}

export const numberFormat = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 2 });

export function formatScore(score: number | null) {
  return score === null ? "Sin calificaciones" : numberFormat.format(score) + " %";
}

export function summarizeCourses(courses: readonly Course[]) {
  const totals = courses.reduce(
    (summary, course) => {
      summary.active += Number(course.estado === "activo");
      summary.badges += course.insignias_emitidas;
      if (course.resultado_promedio !== null) {
        summary.scoredBadges += course.insignias_emitidas;
        summary.scoreTotal += course.resultado_promedio * course.insignias_emitidas;
      }
      return summary;
    },
    { active: 0, badges: 0, scoredBadges: 0, scoreTotal: 0 },
  );
  return {
    active: totals.active,
    badges: totals.badges,
    average: totals.scoredBadges ? totals.scoreTotal / totals.scoredBadges : null,
  };
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function filterCourses(courses: readonly Course[], query: string, status: CourseStatus | "") {
  const term = normalize(query.trim());
  return courses.filter((course) => (
    (!status || course.estado === status) &&
    [course.titulo, course.habilidad].some((value) => normalize(value).includes(term))
  ));
}
