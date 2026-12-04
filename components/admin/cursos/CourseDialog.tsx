"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Chip } from "@/components/ui";
import { courseReportStatus, courseStatuses, type CourseReport, type CourseSummary } from "./data";
import { saveReport, updateReport } from "./reportStore";
import styles from "./cursos.module.css";

export type DialogView =
  | { kind: "catalog" | "reports" | "create" }
  | { kind: "course" | "report" | "regenerate"; id: string; back?: "catalog" | "reports" };

type Props = {
  view: DialogView;
  courses: readonly CourseSummary[];
  reports: readonly CourseReport[];
  onChange: (view: DialogView) => void;
  onClose: () => void;
};

const titles = {
  catalog: "Todos los cursos",
  course: "Detalle del curso",
  reports: "Historial de reportes",
  report: "Revisar reporte",
  regenerate: "Regenerar con IA",
  create: "Reportar error",
};

export function CourseDialog({ view, courses, reports, onChange, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const selectedId = "id" in view ? view.id : undefined;
  const report = reports.find(({ id }) => id === selectedId);
  const course = courses.find(({ id }) => id === (view.kind === "course" ? selectedId : report?.courseId));
  const previous = "back" in view ? view.back : undefined;
  const [message, setMessage] = useState("");

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  useEffect(() => {
    headingRef.current?.focus();
  }, [view]);

  function go(next: DialogView) {
    setMessage("");
    onChange(next);
  }

  function submitReport(input: Parameters<typeof saveReport>[0]) {
    try {
      const id = saveReport(input);
      go({ kind: "report", id, back: "reports" });
      setMessage("Reporte guardado en este navegador.");
    } catch {
      setMessage("No se pudo guardar el reporte. Revisa el almacenamiento del navegador e inténtalo de nuevo.");
    }
  }

  function saveReview(regenerationNote?: string) {
    if (!report) return;
    try {
      if (!updateReport(report.id, regenerationNote === undefined ? { resolve: true } : { regenerationNote })) {
        setMessage("El reporte ya se actualizó. Consulta su estado en el historial.");
        return;
      }
      if (regenerationNote !== undefined) {
        go({ kind: "report", id: report.id, back: previous });
        setMessage("Solicitud de regeneración registrada en este navegador.");
      } else {
        setMessage("Reporte marcado como resuelto.");
        headingRef.current?.focus();
      }
    } catch {
      setMessage("No se pudo guardar el cambio. Inténtalo de nuevo.");
    }
  }

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="courses-dialog-title" onClose={onClose}>
      <header className={styles.dialogHeader}>
        <h2 id="courses-dialog-title" ref={headingRef} tabIndex={-1}>{titles[view.kind]}</h2>
        <Button size="sm" onClick={() => dialogRef.current?.close()}>Cerrar</Button>
      </header>
      {previous && (
        <button type="button" className={styles.textButton} onClick={() => go({ kind: previous })}>
          {previous === "catalog" ? "Volver al catálogo" : "Volver al historial"}
        </button>
      )}
      <p className={styles.feedback} role="status">{message}</p>

      {view.kind === "catalog" && <Catalog courses={courses} onSelect={(id) => go({ kind: "course", id, back: "catalog" })} />}
      {view.kind === "course" && course && <CourseDetail course={course} />}

      {view.kind === "reports" && (
        <ul className={styles.dialogList}>
          {reports.map((item) => (
            <li key={item.id}>
              <div>
                <strong>{item.title}</strong>
                <p>{courses.find(({ id }) => id === item.courseId)?.name} · {courseReportStatus(item)}</p>
              </div>
              <Button size="sm" aria-label={`Revisar ${item.title}`} onClick={() => go({ kind: "report", id: item.id, back: "reports" })}>Revisar</Button>
            </li>
          ))}
        </ul>
      )}

      {view.kind === "report" && report && course && (
        <div className={styles.dialogBody}>
          <div>
            <h3>{report.title}</h3>
            <p>{course.name}{report.lesson && ` · Lección ${report.lesson}: ${course.lessons[report.lesson - 1]}`}</p>
          </div>
          <div><Chip tone={report.resolved ? "ok" : "gap"}>{courseReportStatus(report)}</Chip></div>
          <p>{report.description}</p>
          {report.regenerationNote && <p><strong>Instrucciones de regeneración</strong><br />{report.regenerationNote}</p>}
          {!report.resolved && (
            <div className={styles.actions}>
              <Button type="button" size="md" variant="primary" onClick={() => saveReview()}>Marcar como resuelto</Button>
              {!report.regenerationNote && (
                <Button type="button" size="md" className={styles.regenerate} onClick={() => go({ kind: "regenerate", id: report.id, back: previous })}>
                  Regenerar con IA
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {view.kind === "regenerate" && report && course && (
        <RegenerationForm key={report.id} course={course} report={report} onSubmit={saveReview} />
      )}
      {view.kind === "create" && <ReportForm courses={courses} onSubmit={submitReport} />}
    </dialog>
  );
}

function Catalog({ courses, onSelect }: { courses: readonly CourseSummary[]; onSelect: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"todos" | CourseSummary["status"]>("todos");
  const normalizedQuery = normalize(query.trim());
  const filteredCourses = courses.filter((course) => {
    return (status === "todos" || course.status === status) && normalize(course.name).includes(normalizedQuery);
  });

  return (
    <>
      <div className={styles.filters}>
        <label>Buscar curso
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre del curso" />
        </label>
        <label>Estado
          <select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
            <option value="todos">Todos</option>
            <option value="publicado">Publicado</option>
            <option value="en_revision">En revisión</option>
          </select>
        </label>
      </div>
      {filteredCourses.length === 0 && <p className={styles.empty} role="status">No se encontraron cursos.</p>}
      <ul className={styles.dialogList}>
        {filteredCourses.map((course) => (
          <li key={course.id}>
            <div>
              <strong>{course.name}</strong>
              <p>{courseStatuses[course.status]} · {course.lessons.length} lecciones</p>
            </div>
            <Button size="sm" aria-label={`Ver curso ${course.name}`} onClick={() => onSelect(course.id)}>Ver curso</Button>
          </li>
        ))}
      </ul>
    </>
  );
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function CourseDetail({ course }: { course: CourseSummary }) {
  return (
    <div className={styles.dialogBody}>
      <h3>{course.name}</h3>
      <dl className={styles.courseFacts}>
        <div><dt>Estado</dt><dd>{courseStatuses[course.status]}</dd></div>
        <div><dt>Inscritos</dt><dd>{course.enrolled.toLocaleString("es-MX")}</dd></div>
        <div><dt>Aprobación</dt><dd>{course.approval} %</dd></div>
        <div><dt>Reportes abiertos</dt><dd>{course.pendingReports}</dd></div>
      </dl>
      <h3>Lecciones</h3>
      <ol className={styles.lessons}>
        {course.lessons.map((lesson) => <li key={lesson}>{lesson}</li>)}
      </ol>
    </div>
  );
}

function RegenerationForm({
  course,
  report,
  onSubmit,
}: { course: CourseSummary; report: CourseReport; onSubmit: (note: string) => void }) {
  const [note, setNote] = useState(report.description);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (note.trim()) onSubmit(note.trim());
  }

  return (
    <form className={styles.dialogBody} onSubmit={submit}>
      <p><strong>{course.name}</strong>{report.lesson && ` · Lección ${report.lesson}`}</p>
      <p>La solicitud se guarda en este navegador. La generación de contenido requiere el servicio de IA.</p>
      <label>Instrucciones de regeneración
        <textarea value={note} onChange={(event) => setNote(event.target.value)} required maxLength={800} rows={4} />
      </label>
      <div><Button type="submit" variant="primary" size="md" disabled={!note.trim()}>Registrar solicitud</Button></div>
    </form>
  );
}

function ReportForm({
  courses,
  onSubmit,
}: { courses: readonly CourseSummary[]; onSubmit: (report: Parameters<typeof saveReport>[0]) => void }) {
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const course = courses.find(({ id }) => id === courseId);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!course || !title.trim() || !description.trim()) return;
    const data = new FormData(event.currentTarget);
    const lesson = Number(data.get("lesson")) || null;
    onSubmit({ courseId: course.id, lesson, title: title.trim(), description: description.trim() });
  }

  return (
    <form className={styles.dialogBody} onSubmit={submit}>
      <label>Curso
        <select required value={courseId} onChange={(event) => setCourseId(event.target.value)}>
          <option value="">Selecciona un curso</option>
          {courses.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <label>Lección (opcional)
        <select key={courseId} name="lesson" disabled={!course}>
          <option value="">Curso completo</option>
          {course?.lessons.map((lesson, index) => <option key={lesson} value={index + 1}>{index + 1}. {lesson}</option>)}
        </select>
      </label>
      <label>Título
        <input required value={title} onChange={(event) => setTitle(event.target.value)} maxLength={100} />
      </label>
      <label>Describe el error
        <textarea required value={description} onChange={(event) => setDescription(event.target.value)} maxLength={800} rows={4} />
      </label>
      <div><Button type="submit" variant="primary" size="md" disabled={!course || !title.trim() || !description.trim()}>Guardar reporte</Button></div>
    </form>
  );
}
