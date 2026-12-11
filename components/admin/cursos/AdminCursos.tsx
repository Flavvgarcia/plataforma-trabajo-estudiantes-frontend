"use client";

import { FilasEsqueleto } from "@/components/ui/FilasEsqueleto";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Chip, ProgressBar } from "@/components/ui";
import { CourseDialog } from "./CourseDialog";
import {
  courseStatuses,
  filterCourses,
  formatScore,
  numberFormat,
  summarizeCourses,
  type Course,
  type CourseStatus,
} from "./data";
import { exportCourseReport } from "./exportReport";
import { CoursesError, listCourses } from "./cursosService";
import styles from "./cursos.module.css";

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; courses: Course[] }
  | { kind: "error"; message: string; status?: number };

export function AdminCursos() {
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [retry, setRetry] = useState(0);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<CourseStatus | "">("");
  const [courseId, setCourseId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    listCourses(controller.signal).then(
      (courses) => {
        if (!controller.signal.aborted) setState({ kind: "ready", courses });
      },
      (failure: unknown) => {
        if (controller.signal.aborted) return;
        const error = failure instanceof CoursesError ? failure : undefined;
        setState({
          kind: "error",
          message: error?.message ?? "No se pudieron cargar los cursos. Inténtalo de nuevo.",
          status: error?.status,
        });
      },
    );
    return () => controller.abort();
  }, [retry]);

  function applyCourse(updated: Course) {
    setState((current) => current.kind === "ready"
      ? { kind: "ready", courses: current.courses.map((course) => course.id === updated.id ? updated : course) }
      : current);
  }

  const filtered = state.kind === "ready" ? filterCourses(state.courses, query, status) : [];
  const selected = state.kind === "ready" ? state.courses.find((course) => course.id === courseId) : undefined;
  const totals = state.kind === "ready" ? summarizeCourses(state.courses) : null;

  return (
    <div className={styles.page} lang="es">
      <header className={styles.header}>
        <div>
          <h1>Cursos con IA</h1>
          <p>Consulta los cursos registrados, sus resultados y su disponibilidad.</p>
        </div>
        <Button size="sm" disabled={!filtered.length} onClick={() => exportCourseReport(filtered)}>
          Exportar reporte
        </Button>
      </header>

      {state.kind === "loading" && (
        <div aria-busy="true" className="grid gap-4">
          <span className="sr-only" role="status">Cargando cursos…</span>
          <div aria-hidden="true" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl border border-linea bg-white p-4">
                <div className="esqueleto h-3.5 w-28 rounded-full" />
                <div className="esqueleto mt-3 h-7 w-12 rounded-lg" />
              </div>
            ))}
          </div>
          <div aria-hidden="true" className="rounded-2xl border border-linea bg-white p-4">
            <div className="esqueleto h-4 w-40 rounded-full" />
            <div className="esqueleto mt-4 h-11 w-full rounded-xl" />
            <table className="mt-4 w-full">
              <tbody>
                <FilasEsqueleto anchos={["w-40", "w-20", "w-10", "w-28", "w-14", "w-20"]} filas={3} celda="px-2 py-3.5" />
              </tbody>
            </table>
          </div>
        </div>
      )}

      {state.kind === "error" && (
        <section className={styles.panel} aria-label="Error al cargar cursos">
          <p role="alert">{state.message}</p>
          <div className={styles.actions}>
            {state.status === 401 || state.status === 403 ? (
              <Link className={styles.textLink} href="/login">Ir al inicio de sesión</Link>
            ) : (
              <Button size="sm" onClick={() => {
                setState({ kind: "loading" });
                setRetry((value) => value + 1);
              }}>
                Reintentar
              </Button>
            )}
          </div>
        </section>
      )}

      {state.kind === "ready" && totals && (
        <>
          <dl className={styles.metrics} aria-label="Indicadores de cursos">
            <div className={styles.metric}><dt>Cursos registrados</dt><dd>{numberFormat.format(state.courses.length)}</dd></div>
            <div className={styles.metric}><dt>Cursos activos</dt><dd>{numberFormat.format(totals.active)}</dd></div>
            <div className={styles.metric}><dt>Insignias emitidas</dt><dd>{numberFormat.format(totals.badges)}</dd></div>
            <div className={styles.metric}><dt>Calificación media de insignias</dt><dd>{totals.average === null ? "—" : formatScore(totals.average)}</dd></div>
          </dl>

          <section className={styles.panel} aria-labelledby="courses-title">
            <h2 id="courses-title">Cursos por habilidad</h2>
            {state.courses.length === 0 ? (
              <p className={styles.empty}>Todavía no hay cursos registrados.</p>
            ) : (
              <>
                <div className={styles.filters}>
                  <label>Buscar curso o habilidad
                    <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
                  </label>
                  <label>Estado
                    <select value={status} onChange={(event) => setStatus(event.target.value as CourseStatus | "")}>
                      <option value="">Todos</option>
                      <option value="activo">Activo</option>
                      <option value="retirado">Retirado</option>
                    </select>
                  </label>
                </div>

                {filtered.length === 0 ? (
                  <p className={styles.empty} role="status">No se encontraron cursos con estos filtros.</p>
                ) : (
                  <div className={styles.tableScroll} role="region" aria-label="Tabla de cursos" tabIndex={0}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th scope="col">Curso</th>
                          <th scope="col">Habilidad</th>
                          <th scope="col">Insignias emitidas</th>
                          <th scope="col">Calificación promedio</th>
                          <th scope="col">Estado</th>
                          <th scope="col">Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((course) => (
                          <tr key={course.id}>
                            <th scope="row">{course.titulo}</th>
                            <td>{course.habilidad}</td>
                            <td>{numberFormat.format(course.insignias_emitidas)}</td>
                            <td>
                              <div className={styles.approval}>
                                {course.resultado_promedio !== null && (
                                  <div className={styles.bar}>
                                    <ProgressBar value={course.resultado_promedio} label={"Calificación de " + course.titulo} />
                                  </div>
                                )}
                                <span>{formatScore(course.resultado_promedio)}</span>
                              </div>
                            </td>
                            <td><Chip tone={course.estado === "activo" ? "ok" : "gap"}>{courseStatuses[course.estado]}</Chip></td>
                            <td>
                              <Button size="sm" aria-label={"Ver curso " + course.titulo} onClick={() => setCourseId(course.id)}>
                                Ver curso
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>
        </>
      )}

      {selected && <CourseDialog course={selected} onUpdate={applyCourse} onClose={() => setCourseId(null)} />}
    </div>
  );
}
