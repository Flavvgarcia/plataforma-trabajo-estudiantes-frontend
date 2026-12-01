export type Category = "review" | "ai" | "vacancy";
export type Outcome = "keep" | "clarify" | "remove" | "confirm" | "dismiss" | "withdraw";
export interface Report {
  id: string;
  category: Category;
  title: string;
  company: string;
  summary: string;
  reason: string;
  evidence: string;
  reporter: string;
  ageHours: number;
}

export const categories = {
  review: { plural: "Reseñas", label: "Reseña", heading: "Reseña reportada", field: "Texto de la reseña" },
  ai: { plural: "Errores de IA", label: "Error de IA", heading: "Error de IA reportado", field: "Evidencia del error" },
  vacancy: { plural: "Vacantes vencidas", label: "Vacante", heading: "Vacante reportada", field: "Detalle de la publicación" },
} as const;

export const actions: Record<Category, Outcome[]> = {
  review: ["keep", "clarify", "remove"],
  ai: ["confirm", "clarify", "dismiss"],
  vacancy: ["keep", "clarify", "withdraw"],
};

export function actionLabel(action: Outcome, category: Category) {
  switch (action) {
    case "keep": return category === "vacancy" ? "Mantener publicación" : "Mantener reseña";
    case "clarify": return "Pedir aclaración al usuario";
    case "remove": return "Eliminar reseña";
    case "confirm": return "Confirmar error de IA";
    case "dismiss": return "Descartar reporte";
    case "withdraw": return "Retirar vacante";
  }
}

const reviews: Report[] = [
  { id: "RES-01", category: "review", title: "Nova Software", company: "Nova Software", summary: "Comentario ofensivo hacia una persona entrevistadora.", reporter: "3 usuarios", reason: "Lenguaje ofensivo", evidence: "El proceso fue desorganizado y el entrevistador fue grosero.", ageHours: 3 },
  { id: "RES-02", category: "review", title: "Datacorp MX", company: "Datacorp MX", summary: "Posible reseña falsa: sin proceso verificado.", reporter: "1 usuario", reason: "Proceso sin verificar", evidence: "Me rechazaron sin entrevista. No recibí respuesta a mi postulación.", ageHours: 25 },
  { id: "RES-03", category: "review", title: "Taller Digital", company: "Taller Digital", summary: "La reseña incluye información de contacto personal.", reporter: "2 usuarios", reason: "Datos personales", evidence: "La publicación invita a contactar a una persona por su número particular.", ageHours: 48 },
  { id: "RES-04", category: "review", title: "Laboratorio Ámbar", company: "Laboratorio Ámbar", summary: "Dos reseñas repiten el mismo comentario.", reporter: "1 usuario", reason: "Contenido duplicado", evidence: "El mismo texto aparece en dos reseñas publicadas el mismo día.", ageHours: 53 },
  { id: "RES-05", category: "review", title: "Nodo Sistemas", company: "Nodo Sistemas", summary: "El comentario incluye publicidad ajena al proceso.", reporter: "1 usuario", reason: "Publicidad", evidence: "La reseña ofrece un curso de pago en lugar de describir la entrevista.", ageHours: 72 },
];

const aiErrors: Report[] = [
  { id: "IA-01", category: "ai", title: "Gap incorrecto", company: "Nova Software", summary: "TypeScript marcado como faltante, pero sí está en el CV.", reporter: "1 estudiante", reason: "Habilidad mal identificada", evidence: "El CV menciona TypeScript en el proyecto de residencia. La coincidencia lo indica como habilidad faltante.", ageHours: 27 },
  { id: "IA-02", category: "ai", title: "Curso SQL", company: "Talented", summary: "Una pregunta del cuestionario tiene dos respuestas correctas.", reporter: "2 estudiantes", reason: "Evaluación ambigua", evidence: "La pregunta 3 admite dos consultas equivalentes, pero el cuestionario solo acepta una.", ageHours: 51 },
  { id: "IA-03", category: "ai", title: "Fechas del CV", company: "Talented", summary: "La extracción invierte las fechas de una residencia.", reporter: "1 estudiante", reason: "Extracción incorrecta", evidence: "El documento indica enero a junio. El resumen generado muestra junio como fecha de inicio.", ageHours: 57 },
];

const jobs = [
  ["Diseñador UX", "Estudio Lila"], ["Desarrollador frontend", "Nova Software"],
  ["Analista de datos", "Datacorp MX"], ["Soporte técnico", "Nodo Sistemas"],
  ["Practicante de QA", "Taller Digital"], ["Diseñador UI", "Estudio Lila"],
  ["Desarrollador móvil", "Laboratorio Ámbar"], ["Auxiliar de redes", "Nodo Sistemas"],
  ["Practicante de producto", "Estudio Lila"], ["Analista SQL", "Datacorp MX"],
  ["Becario de desarrollo", "Nova Software"], ["Asistente de sistemas", "Taller Digital"],
];
const vacancies: Report[] = jobs.map(([title, company], i) => ({
  id: `VAC-${i + 1}`, category: "vacancy", title, company, reporter: "Revisión de vigencia",
  reason: "Fecha de cierre superada", summary: "El plazo de postulación terminó y sigue publicada.",
  evidence: `La convocatoria de ${company} para «${title}» continúa visible después del cierre. La fuente ya no recibe postulaciones.`,
  ageHours: 72 + i * 6,
}));

// La primera página reproduce la bandeja mixta de la maqueta.
export const reports = [reviews[0], reviews[1], aiErrors[0], aiErrors[1], vacancies[0],
  ...reviews.slice(2), aiErrors[2], ...vacancies.slice(1)];
export const weeklyBaseline = { resolved: 34, totalHours: 136 };
