export const courseStatuses = {
  publicado: "Publicado",
  en_revision: "En revisión",
} as const;

export type Course = {
  id: string;
  name: string;
  enrolled: number;
  approval: number;
  status: keyof typeof courseStatuses;
  lessons: readonly string[];
};

export type CourseReport = {
  id: string;
  courseId: string;
  lesson: number | null;
  title: string;
  description: string;
  regenerationNote?: string;
  resolved?: boolean;
};

export const courses: readonly Course[] = [
  {
    id: "typescript",
    name: "TypeScript básico",
    enrolled: 320,
    approval: 88,
    status: "publicado",
    lessons: ["Introducción", "Tipos básicos", "Funciones", "Interfaces", "Proyecto final"],
  },
  {
    id: "react",
    name: "React avanzado",
    enrolled: 280,
    approval: 82,
    status: "publicado",
    lessons: ["Estado compartido", "Hooks propios", "Rendimiento", "Pruebas"],
  },
  {
    id: "sql",
    name: "SQL esencial",
    enrolled: 410,
    approval: 74,
    status: "en_revision",
    lessons: ["Consultas SELECT", "Filtros y orden", "Uniones entre tablas", "Agregaciones"],
  },
  {
    id: "git",
    name: "Git en equipo",
    enrolled: 150,
    approval: 69,
    status: "publicado",
    lessons: ["Historial de cambios", "Ramas", "Resolución de conflictos"],
  },
  {
    id: "python",
    name: "Python para datos",
    enrolled: 80,
    approval: 91,
    status: "publicado",
    lessons: ["Tipos y colecciones", "Archivos CSV", "Limpieza de datos"],
  },
  {
    id: "accesibilidad",
    name: "Accesibilidad web",
    enrolled: 116,
    approval: 55,
    status: "publicado",
    lessons: ["HTML semántico", "Navegación por teclado", "Contraste"],
  },
  {
    id: "apis",
    name: "Diseño de API REST",
    enrolled: 97,
    approval: 53,
    status: "publicado",
    lessons: ["Recursos y rutas", "Métodos HTTP", "Códigos de estado"],
  },
  {
    id: "hojas",
    name: "Hojas de cálculo",
    enrolled: 62,
    approval: 56,
    status: "en_revision",
    lessons: ["Referencias de celda", "Funciones de resumen", "Tablas dinámicas"],
  },
];

export const dashboardTotals = {
  generated: 1240,
  firstLessonSeconds: 14,
};

export const initialReports: readonly CourseReport[] = [
  {
    id: "sql-uniones",
    courseId: "sql",
    lesson: 3,
    title: "Pregunta con dos respuestas correctas",
    description: "Dos opciones del cuestionario describen un LEFT JOIN. Revisar las alternativas y la retroalimentación.",
  },
  {
    id: "typescript-tipos",
    courseId: "typescript",
    lesson: 2,
    title: "Explicación incompleta",
    description: "Agregar un ejemplo que muestre la diferencia entre inferir un tipo y declararlo de forma explícita.",
  },
  {
    id: "sql-orden",
    courseId: "sql",
    lesson: 2,
    title: "Ejemplo de ordenamiento confuso",
    description: "El ejemplo ordena de menor a mayor, pero el texto describe un orden descendente.",
  },
];

export function courseReportStatus(report: CourseReport) {
  if (report.resolved) return "Resuelto";
  return report.regenerationNote ? "Regeneración solicitada" : "Pendiente";
}

export function getCourseSummary(course: Course, reports: readonly CourseReport[]) {
  const openReports = reports.filter((report) => report.courseId === course.id && !report.resolved);
  return {
    ...course,
    pendingReports: openReports.length,
    status: openReports.some((report) => report.regenerationNote) ? "en_revision" as const : course.status,
  };
}

export type CourseSummary = ReturnType<typeof getCourseSummary>;
