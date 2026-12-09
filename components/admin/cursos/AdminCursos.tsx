"use client";

import { useState } from "react";
import { AiNotice, Button, Chip, ProgressBar } from "@/components/ui";
import {
  courseStatuses,
  courses,
  dashboardTotals,
  getCourseSummary,
  type CourseSummary,
} from "./data";
import { CourseDialog, type DialogView } from "./CourseDialog";
import { exportCourseReport } from "./exportReport";
import { useCourseReports } from "./reportStore";
import styles from "./cursos.module.css";

const numberFormat = new Intl.NumberFormat("es-MX");

function CourseStatus({ status }: { status: CourseSummary["status"] }) {
  return <Chip tone={status === "publicado" ? "ok" : "gap"}>{courseStatuses[status]}</Chip>;
}

export function AdminCursos() {
  const reports = useCourseReports();
  const [view, setView] = useState<DialogView | null>(null);
  const openReports = reports.filter((report) => !report.resolved);
  const summaries = courses.map((course) => getCourseSummary(course, reports));
  const average = Math.round(courses.reduce((total, course) => total + course.approval, 0) / courses.length);
  const metrics = [
    { label: "Cursos generados", value: numberFormat.format(dashboardTotals.generated) },
    { label: "Aprobación promedio", value: average + " %", tone: styles.approved },
    { label: "Errores reportados", value: numberFormat.format(openReports.length), tone: styles.warning },
    { label: "Carga de 1.ª lección", value: dashboardTotals.firstLessonSeconds + " s" },
  ];

  return (
    <div className={styles.page} lang="es">
      <header className={styles.header}>
        <div>
          <h1>Cursos con IA</h1>
          <p>Minicursos generados y su desempeño</p>
        </div>
        <Button size="sm" onClick={() => exportCourseReport(summaries)}>Exportar reporte</Button>
      </header>

      <dl className={styles.metrics} aria-label="Indicadores de cursos">
        {metrics.map(({ label, value, tone }) => (
          <div className={styles.metric} key={label}>
            <dt>{label}</dt>
            <dd className={tone}>{value}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.columns}>
        <section className={styles.panel} aria-labelledby="courses-title">
          <header className={styles.panelHeader}>
            <h2 id="courses-title">Cursos por habilidad</h2>
            <Button size="sm" onClick={() => setView({ kind: "catalog" })}>Ver todos los cursos</Button>
          </header>
          <div className={styles.tableScroll} role="region" aria-label="Tabla de cursos" tabIndex={0}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Curso</th>
                  <th scope="col">Inscritos</th>
                  <th scope="col">Aprobación</th>
                  <th scope="col">Reportes</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Acción</th>
                </tr>
              </thead>
              <tbody>
                {summaries.slice(0, 5).map((course) => (
                  <tr key={course.id}>
                    <th scope="row">{course.name}</th>
                    <td>{numberFormat.format(course.enrolled)}</td>
                    <td>
                      <div className={styles.approval}>
                        <div className={styles.bar}><ProgressBar value={course.approval} label={`Aprobación de ${course.name}`} /></div>
                        <span>{course.approval}&nbsp;%</span>
                      </div>
                    </td>
                    <td>{course.pendingReports}</td>
                    <td><CourseStatus status={course.status} /></td>
                    <td>
                      <Button size="sm" aria-label={`Ver curso ${course.name}`} onClick={() => setView({ kind: "course", id: course.id })}>
                        Ver curso
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className={styles.reportColumn}>
          <section className={styles.panel} aria-labelledby="reports-title">
            <header className={styles.panelHeader}>
              <h2 id="reports-title">Errores reportados</h2>
              <button type="button" className={styles.textButton} onClick={() => setView({ kind: "reports" })}>Historial</button>
            </header>
            <div className={styles.reportList}>
              {openReports.length === 0 && <p className={styles.empty}>No hay reportes pendientes.</p>}
              {openReports.slice(0, 2).map((report) => {
                const course = courses.find(({ id }) => id === report.courseId);
                return (
                  <article key={report.id} className={styles.reportCard}>
                    <h3>{report.title}</h3>
                    <p>{course?.name}{report.lesson && ` · Lección ${report.lesson}`}</p>
                    <div className={styles.actions}>
                      <Button size="sm" aria-label={`Revisar ${report.title}`} onClick={() => setView({ kind: "report", id: report.id })}>Revisar</Button>
                      {report.regenerationNote ? (
                        <Chip tone="gap">Regeneración solicitada</Chip>
                      ) : (
                        <Button size="sm" className={styles.regenerate} aria-label={`Regenerar con IA: ${report.title}`} onClick={() => setView({ kind: "regenerate", id: report.id })}>
                          Regenerar con IA
                        </Button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <AiNotice onReport={() => setView({ kind: "create" })}>
            Los cursos regenerados mantienen el aviso de contenido generado por IA.
          </AiNotice>
        </div>
      </div>

      {view && (
        <CourseDialog
          view={view}
          reports={reports}
          courses={summaries}
          onChange={setView}
          onClose={() => setView(null)}
        />
      )}
    </div>
  );
}
