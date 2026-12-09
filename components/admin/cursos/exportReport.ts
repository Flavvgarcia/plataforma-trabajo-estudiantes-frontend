import { courseStatuses, type Course } from "./data";

function csvCell(value: string | number) {
  const text = String(value);
  const escaped = typeof value === "string" && /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(text) ? "'" + text : text;
  return '"' + escaped.replaceAll('"', '""') + '"';
}

export function exportCourseReport(courses: readonly Course[]) {
  const rows = [
    ["Curso", "Habilidad", "Insignias emitidas", "Calificación promedio (%)", "Lecciones", "Estado"],
    ...courses.map((course) => [
      course.titulo,
      course.habilidad,
      course.insignias_emitidas,
      course.resultado_promedio ?? "",
      course.num_lecciones,
      courseStatuses[course.estado],
    ]),
  ];

  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "reporte-cursos.csv";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
