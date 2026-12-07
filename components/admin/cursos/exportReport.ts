import { courseStatuses, type CourseSummary } from "./data";

export function exportCourseReport(courses: readonly CourseSummary[]) {
  const rows = [
    ["Curso", "Inscritos", "Aprobación (%)", "Reportes abiertos", "Estado"],
    ...courses.map((course) => [
      course.name,
      course.enrolled,
      course.approval,
      course.pendingReports,
      courseStatuses[course.status],
    ]),
  ];

  const csv = rows.map((row) => row.map((cell) => {
    return '"' + String(cell).replaceAll('"', '""') + '"';
  }).join(",")).join("\r\n");

  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "reporte-cursos.csv";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
