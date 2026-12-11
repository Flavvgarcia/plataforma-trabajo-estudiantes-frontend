"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ResumeCard from "./ResumeCard";
import ResumeDownloads from "./ResumeDownloads";
import ResumeEditor from "./ResumeEditor";
import { joinFields, type Resume, type ResumeSummary } from "./resume";
import { approveResume, createResume, deleteResume, listResumes, readResume, readVacancyTitle, ResumeError, updateResume } from "./resumeApi";

const primary = "min-h-12 rounded-xl bg-[#3930aa] px-4 text-sm font-bold text-white enabled:hover:bg-[#292179] disabled:opacity-60";
const secondary = "min-h-12 rounded-xl border-2 border-[#3930aa] bg-white px-4 text-sm font-bold text-[#3930aa] enabled:hover:bg-tinte disabled:opacity-50";

function describeError(error: unknown) {
  return error instanceof ResumeError ? error : new ResumeError("No se pudo conectar. Comprueba tu conexión e inténtalo de nuevo.", 0);
}

function versionLabel(cv: ResumeSummary) {
  return `${cv.vacante || "CV general"} · v${cv.version} · ${cv.estado === "aprobado" ? "Aprobado" : "Borrador"}`;
}

export default function AdaptedResume({ vacancyId }: { vacancyId: string | null }) {
  const [history, setHistory] = useState<ResumeSummary[]>([]);
  const [vacancyTitle, setVacancyTitle] = useState("");
  const [cv, setCv] = useState<Resume | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ResumeError | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const lock = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const list = await listResumes(controller.signal);
        const versions = vacancyId ? list.filter(item => item.vacante_id === vacancyId) : list;
        const latest = versions[0] ? await readResume(versions[0].id, controller.signal) : null;
        const title = vacancyId && !latest ? await readVacancyTitle(vacancyId, controller.signal) : "";
        if (controller.signal.aborted) return;
        setVacancyTitle(title);
        setHistory(versions);
        setCv(latest);
        setLoaded(true);
      } catch (cause) {
        if (!controller.signal.aborted) setError(describeError(cause));
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt, vacancyId]);

  async function run(operation: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try { await operation(); }
    catch (cause) { setError(describeError(cause)); }
    finally { lock.current = false; setBusy(false); }
  }

  function generate(target: string | null) {
    return run(async () => {
      const created = await createResume(target);
      setHistory(items => [created, ...items]);
      setCv(created);
    });
  }

  function approve(current: Resume) {
    return run(async () => {
      const approved = await approveResume(current.id);
      setCv(approved);
      setHistory(items => items.map(item => item.id === approved.id ? approved : item));
    });
  }

  function save(current: Resume, contenido: Resume["contenido"]) {
    return run(async () => {
      const updated = await updateResume(current.id, contenido);
      setCv(updated);
      setEditing(false);
    });
  }

  function remove(current: Resume) {
    return run(async () => {
      await deleteResume(current.id);
      const rest = history.filter(item => item.id !== current.id);
      setHistory(rest);
      setCv(rest[0] ? await readResume(rest[0].id) : null);
      setConfirmDelete(false);
    });
  }

  function reload() {
    setError(null);
    setLoaded(false);
    setAttempt(value => value + 1);
  }

  const accessError = error?.status === 401 || error?.status === 403;
  const target = cv?.contenido.vacante;
  return (
    <div className="mx-auto w-full max-w-6xl pt-2 pb-12 text-[#171633] lg:pt-4">
      <header className="mb-5">
        <h1 className="text-[24px] font-bold tracking-tight sm:text-[28px]">
          {!loaded && !error ? <span aria-hidden="true" className="esqueleto inline-block h-7 w-40 rounded-lg align-middle" /> : target ? "CV adaptado" : "Mis CVs"}
        </h1>
        {cv && !accessError && <p className="mt-1 text-sm text-[#535373]">{joinFields(target?.titulo || "CV general", target?.empresa, `Versión ${cv.version}`, cv.estado === "aprobado" ? "Aprobado" : "Borrador")}</p>}
      </header>

      {error && <div role="alert" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm">
        {error.message}{" "}
        {accessError
          ? <Link href="/login" className="font-bold underline">Ir al inicio de sesión</Link>
          : vacancyId && error.status === 404
            ? <Link href="/vacantes" className="font-bold underline">Volver a Vacantes</Link>
            : <button className="font-bold underline" onClick={reload} disabled={busy}>Actualizar historial</button>}
      </div>}
      {!loaded && !error && <CvEsqueleto />}

      {loaded && !accessError && <>
        {cv ? (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              {history.length > 1 && <label className="grid max-w-full gap-1 text-sm font-semibold">
                Versiones guardadas
                <select value={cv.id} disabled={busy}
                  onChange={event => {
                    const id = event.currentTarget.value;
                    void run(async () => setCv(await readResume(id)));
                  }}
                  className="min-h-11 max-w-full rounded-lg border border-[#aaa8c5] bg-white px-3">
                  {history.map(item => <option key={item.id} value={item.id}>{versionLabel(item)}</option>)}
                </select>
              </label>}
              {!vacancyId && cv.vacante_id && <button className={secondary} disabled={busy} onClick={() => generate(null)}>Generar CV general</button>}
            </div>
            <div className="grid items-start gap-3 min-[901px]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] min-[901px]:grid-rows-[auto_1fr] min-[901px]:gap-x-4">
              <aside className="rounded-xl border border-[#ea8b37] bg-[#fff4df] p-3 text-sm text-[#663700] min-[901px]:col-start-2">
                <strong>Generado desde tu perfil.</strong> Revisa los datos antes de aprobar.{" "}
                <Link href="/mi-perfil" className="font-bold text-[#3930aa] underline">Ver mi perfil</Link>
              </aside>
              {editing && cv.estado === "borrador"
                ? <ResumeEditor cv={cv} busy={busy} onGuardar={contenido => save(cv, contenido)} onCancelar={() => setEditing(false)} />
                : <ResumeCard cv={cv} />}
              <div role="group" aria-label="Acciones del CV" aria-busy={busy} className="grid gap-3 min-[901px]:col-start-2 min-[901px]:row-start-2">
                <button disabled={busy || cv.estado !== "borrador"} onClick={() => approve(cv)} className={primary}>
                  {cv.estado === "aprobado" ? "✓ CV aprobado" : "Aprobar"}
                </button>
                {cv.estado === "borrador" && !editing && <button disabled={busy} onClick={() => setEditing(true)} className={secondary}>Editar borrador</button>}
                <button disabled={busy} onClick={() => generate(cv.vacante_id)} className={secondary}>Generar nueva versión</button>
                <ResumeDownloads cv={cv} busy={busy} onDownload={run} />
                {!confirmDelete
                  ? <button disabled={busy} onClick={() => setConfirmDelete(true)} className="min-h-11 text-sm font-bold text-[#b42318] hover:underline">Borrar esta versión</button>
                  : <div role="alertdialog" aria-labelledby="borrar-cv" className="rounded-xl border border-[#b42318] bg-[#fef2f2] p-3 text-sm">
                      <p id="borrar-cv" className="font-semibold text-[#7a271a]">¿Borrar la versión {cv.version}? No se puede deshacer.</p>
                      <div className="mt-2 flex gap-2">
                        <button disabled={busy} onClick={() => remove(cv)} className="rounded-lg bg-[#b42318] px-3 py-1.5 font-semibold text-white">Sí, borrar</button>
                        <button onClick={() => setConfirmDelete(false)} className="rounded-lg border border-[#c7c5df] bg-white px-3 py-1.5 font-semibold">Cancelar</button>
                      </div>
                    </div>}
              </div>
            </div>
          </>
        ) : (
          <section className="grid justify-items-start gap-3 rounded-xl border border-[#e2e1f1] bg-white p-6">
            <h2 className="text-lg font-bold">{vacancyId ? vacancyTitle : "Todavía no tienes CV guardados"}</h2>
            {vacancyId && <p className="text-sm text-[#535373]">Todavía no tienes un CV para esta vacante.</p>}
            <button className={primary} disabled={busy} onClick={() => generate(vacancyId)}>
              {vacancyId ? "Generar CV para esta vacante" : "Generar CV general"}
            </button>
          </section>
        )}
      </>}
    </div>
  );
}

/** Esqueleto con la forma del CV y sus acciones, mientras carga. */
export function CvEsqueleto() {
  return (
    <div aria-busy="true" className="grid items-start gap-3 min-[901px]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] min-[901px]:gap-x-4">
      <span className="sr-only" role="status">Cargando tus CV…</span>
      <div aria-hidden="true" className="rounded-xl border border-[#e2e1f1] bg-white p-6">
        <div className="esqueleto h-6 w-48 rounded-lg" />
        <div className="esqueleto mt-2 h-3.5 w-36 rounded-full" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="mt-6">
            <div className="esqueleto h-3.5 w-24 rounded-full" />
            <div className="esqueleto mt-3 h-3 w-full rounded-full" />
            <div className="esqueleto mt-2 h-3 w-5/6 rounded-full" />
            <div className="esqueleto mt-2 h-3 w-2/3 rounded-full" />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="grid gap-3">
        <div className="esqueleto h-14 w-full rounded-xl" />
        <div className="esqueleto h-11 w-full rounded-xl" />
        <div className="esqueleto h-11 w-full rounded-xl" />
        <div className="esqueleto h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}
