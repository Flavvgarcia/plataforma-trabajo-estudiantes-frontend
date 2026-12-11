"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AiNotice, Button, Chip } from "@/components/ui";
import { courseStatuses, formatScore, numberFormat, type Course, type CourseDetail } from "./data";
import { CoursesError, readCourse, updateCourseStatus } from "./cursosService";
import styles from "./cursos.module.css";

type Props = { course: Course; onUpdate: (course: Course) => void; onClose: () => void };
type Preview =
  | { kind: "loading" }
  | { kind: "ready"; content: CourseDetail }
  | { kind: "error"; message: string };

const videoHosts = new Set(["www.youtube-nocookie.com", "player.vimeo.com"]);

function VideoLink({ value, label }: { value: string | null; label: string }) {
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || !videoHosts.has(url.hostname) || url.username || url.password) return null;
  return <a className={styles.textLink} href={url.href} target="_blank" rel="noreferrer">{label}</a>;
}

export function CourseDialog({ course, onUpdate, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const saving = useRef(false);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const active = course.estado === "activo";
  const nextStatus = active ? "retirado" : "activo";
  const action = active ? "Retirar curso" : "Reactivar curso";

  useEffect(() => {
    const dialog = dialogRef.current;
    const focused = document.activeElement;
    dialog?.showModal();
    headingRef.current?.focus();
    return () => {
      if (dialog?.open) dialog.close();
      if (focused instanceof HTMLElement && focused.isConnected) focused.focus();
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const motive = reason.trim();
    if (motive.length < 5 || motive.length > 500 || saving.current) return;

    saving.current = true;
    setBusy(true);
    setFailure("");
    setMessage("");
    try {
      const updated = await updateCourseStatus(course.id, nextStatus, motive);
      onUpdate(updated);
      setEditing(false);
      setReason("");
      setMessage(updated.estado === "activo" ? "Curso reactivado." : "Curso retirado.");
      headingRef.current?.focus();
    } catch (error) {
      setFailure(error instanceof CoursesError ? error.message : "No se pudo cambiar el estado. Inténtalo de nuevo.");
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="course-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving.current) onClose();
      }}
    >
      <header className={styles.dialogHeader}>
        <h2 id="course-dialog-title" ref={headingRef} tabIndex={-1}>{course.titulo}</h2>
        <Button size="sm" disabled={busy} onClick={onClose}>Cerrar</Button>
      </header>
      <div className={styles.dialogBody}>
        {course.descripcion && <p>{course.descripcion}</p>}
        <dl className={styles.courseFacts}>
          <div><dt>Estado</dt><dd><Chip tone={active ? "ok" : "gap"}>{courseStatuses[course.estado]}</Chip></dd></div>
          <div><dt>Habilidad</dt><dd>{course.habilidad}</dd></div>
          <div><dt>Insignias emitidas</dt><dd>{numberFormat.format(course.insignias_emitidas)}</dd></div>
          <div><dt>Calificación promedio</dt><dd>{formatScore(course.resultado_promedio)}</dd></div>
          <div><dt>Calificación mínima</dt><dd>{formatScore(course.calificacion_minima)}</dd></div>
          <div><dt>Lecciones</dt><dd>{numberFormat.format(course.num_lecciones)}</dd></div>
          {course.duracion_total_min !== null && <div><dt>Duración total</dt><dd>{course.duracion_total_min} min</dd></div>}
        </dl>
        {course.generado_por_ia && <AiNotice />}
        {active
          ? <CoursePreview externalId={course.id_externo} />
          : <p>El temario y los videos se pueden consultar mientras el curso está activo.</p>}

        {message && <p role="status" className={styles.feedback}>{message}</p>}
        {editing ? (
          <form className={styles.dialogBody} onSubmit={submit}>
            <p>{active
              ? "El curso dejará de aparecer en las sugerencias y se conservarán las insignias emitidas."
              : "El curso volverá a estar disponible para estudiantes."}</p>
            <label>Motivo para la bitácora
              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                minLength={5}
                maxLength={500}
                rows={3}
                required
                disabled={busy}
              />
            </label>
            {failure && <p role="alert" className={styles.feedback}>{failure}</p>}
            <div className={styles.actions}>
              <Button type="submit" size="md" variant={active ? "danger" : "primary"} disabled={busy || reason.trim().length < 5}>
                {busy ? "Guardando…" : action}
              </Button>
              <Button size="md" disabled={busy} onClick={() => {
                setEditing(false);
                setReason("");
                setFailure("");
              }}>
                Cancelar
              </Button>
            </div>
          </form>
        ) : (
          <div><Button size="sm" variant={active ? "danger" : "secondary"} onClick={() => {
            setEditing(true);
            setMessage("");
          }}>{action}</Button></div>
        )}
      </div>
    </dialog>
  );
}

function CoursePreview({ externalId }: { externalId: string }) {
  const [preview, setPreview] = useState<Preview>({ kind: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    readCourse(externalId, controller.signal).then(
      (content) => {
        if (!controller.signal.aborted) setPreview({ kind: "ready", content });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setPreview({
          kind: "error",
          message: error instanceof CoursesError ? error.message : "No se pudo cargar el temario.",
        });
      },
    );
    return () => controller.abort();
  }, [externalId]);

  if (preview.kind === "loading") {
    return (
      <div aria-busy="true" className="grid gap-2.5">
        <span className="sr-only" role="status">Cargando temario…</span>
        <div aria-hidden="true" className="esqueleto h-4 w-24 rounded-full" />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} aria-hidden="true" className="esqueleto h-10 w-full rounded-xl" />
        ))}
      </div>
    );
  }
  if (preview.kind === "error") return <p role="alert">{preview.message}</p>;

  const { lecciones, video_embed_url } = preview.content;
  return (
    <section aria-label="Temario del curso" className={styles.dialogBody}>
      <h3>Temario</h3>
      <VideoLink value={video_embed_url} label="Abrir video principal" />
      {lecciones.length === 0 ? <p>El curso todavía no tiene lecciones registradas.</p> : (
        <ol className={styles.lessons}>
          {lecciones.map((lesson, index) => (
            <li key={index}>
              {lesson.titulo}{lesson.duracion_min === null ? "" : " · " + lesson.duracion_min + " min"}
              {" "}<VideoLink value={lesson.embed_url} label={"Abrir video de " + lesson.titulo} />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
