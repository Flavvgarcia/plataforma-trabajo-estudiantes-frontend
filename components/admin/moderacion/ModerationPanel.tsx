"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AuditLog, DecisionForm, Modal, Pagination } from "./ModerationDialog";
import { Badge, outline, ReportDetail } from "./ReportDetail";
import {
  actionLabel, categoryName, describeError, loadCases, loadStats, ModerationError,
  pageSize, saveDecision, type Action, type Case, type Category,
} from "./moderationApi";

type Overlay = { kind: "audit" } | { kind: "detail"; item: Case } |
  { kind: "decision"; item: Case; action: Action; mobile: boolean };
const shortDate = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric" });

export default function ModerationPanel() {
  const [category, setCategory] = useState<Category>("review");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [queue, setQueue] = useState<Awaited<ReturnType<typeof loadCases>> | null>(null);
  const [stats, setStats] = useState<Awaited<ReturnType<typeof loadStats>> | null>(null);
  const [statsFailed, setStatsFailed] = useState(false);
  const [error, setError] = useState<ModerationError | null>(null);
  const [selectedId, select] = useState("");
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [notice, setNotice] = useState("");
  const [decisionError, setDecisionError] = useState("");
  const [saving, setSaving] = useState(false);
  const lock = useRef(false);

  useEffect(() => {
    const c = new AbortController();
    loadCases(category, page, c.signal).then(result => {
      if (c.signal.aborted) return;
      const last = Math.max(1, Math.ceil(result.total / pageSize));
      if (page > last) setPage(last);
      else setQueue(result);
    }).catch(cause => { if (!c.signal.aborted) setError(describeError(cause)); });
    return () => c.abort();
  }, [category, page, revision]);

  useEffect(() => {
    const c = new AbortController();
    loadStats(c.signal).then(result => { if (!c.signal.aborted) setStats(result); })
      .catch(() => { if (!c.signal.aborted) setStatsFailed(true); });
    return () => c.abort();
  }, [revision]);

  function refresh() {
    setError(null); setQueue(null); setStats(null); setStatsFailed(false); setRevision(value => value + 1);
  }
  function navigate(nextCategory: Category, nextPage: number) {
    if (category === nextCategory && page === nextPage) return;
    setCategory(nextCategory); setPage(nextPage); setQueue(null); setError(null); setNotice(""); select("");
  }
  function close() {
    if (lock.current) return;
    setOverlay(overlay?.kind === "decision" && overlay.mobile ? { kind: "detail", item: overlay.item } : null);
    setDecisionError("");
  }
  async function confirm(note: string) {
    if (overlay?.kind !== "decision" || lock.current) return;
    lock.current = true;
    setSaving(true); setDecisionError("");
    try {
      await saveDecision(overlay.item, overlay.action, note);
      setOverlay(null);
      setNotice(overlay.action === "pedir_aclaracion" ? "Aclaración solicitada." : "Decisión registrada.");
      refresh();
    } catch (cause) {
      const failure = describeError(cause);
      if (failure.status === 409 || failure.status === 404) {
        setOverlay(null); setNotice(failure.message); refresh();
      } else if (failure.status === 401 || failure.status === 403) {
        setOverlay(null); setQueue(null); setStats(null); setError(failure);
      } else setDecisionError(failure.message);
    } finally { lock.current = false; setSaving(false); }
  }
  function detail(item: Case, mobile: boolean) {
    return <ReportDetail item={item} onAction={action => {
      setDecisionError(""); setOverlay({ kind: "decision", item, action, mobile });
    }} />;
  }
  const denied = error?.status === 401 || error?.status === 403;
  const selected = queue?.cases.find(item => item.id === selectedId) ?? queue?.cases[0];
  const metrics = [
    ["Pendientes", stats ? stats.reviews + stats.vacancies : "—", "text-[#bf5300]"],
    ["Decisiones finales sobre reseñas esta semana", stats?.decisions ?? "—", "text-[#16803b]"],
    ["Reseñas en aclaración", stats?.clarifications ?? "—", "text-[#3730A3]"],
  ];

  return <div lang="es" className="mx-auto w-full max-w-[1600px] leading-snug text-[#12122B]">
    <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-[28px] leading-tight font-bold tracking-tight sm:text-[32px]">Moderación</h1>
        <p className="text-sm text-[#525270]">Reportes pendientes de revisión</p></div>
      <button disabled={!queue || denied} onClick={() => setOverlay({ kind: "audit" })} className={outline + " text-sm"}>Ver auditoría</button>
    </header>
    {error && <p role="alert" className="mb-4 rounded-xl bg-amber-50 p-4">{error.message}{" "}
      {denied ? <Link className="font-bold underline" href="/login">Ir al inicio de sesión</Link>
        : <button className="font-bold underline" onClick={refresh}>Reintentar</button>}</p>}
    {!denied && <>
      <dl className="mb-4 grid grid-cols-3 gap-2 sm:gap-3">
        {metrics.map(([label, value, color]) => <div key={label} className="min-w-0 rounded-2xl border border-[#e4e3f1] bg-white p-2.5 sm:p-4">
          <dt className="text-xs text-[#525270] sm:text-sm">{label}</dt><dd className={`mt-1 text-2xl font-bold sm:text-3xl ${color}`}>{value}</dd>
        </div>)}
      </dl>
      {statsFailed && !error && <p className="mb-3 text-sm">No se pudieron cargar los indicadores. <button onClick={refresh} className="underline">Reintentar</button></p>}
      <div role="group" aria-label="Filtrar casos" className="mb-4 flex flex-wrap gap-2">
        {(["review", "vacancy"] as const).map(key => <button key={key} aria-pressed={category === key}
          onClick={() => navigate(key, 1)} className={outline + " text-sm aria-pressed:bg-[#3730A3] aria-pressed:text-white"}>
          {categoryName[key]}{stats && ` · ${key === "review" ? stats.reviews : stats.vacancies}`}
        </button>)}
      </div>
      <p role="status" className="mb-3 rounded-lg bg-[#eeedfc] px-3 py-2 text-sm text-[#3730A3] empty:hidden">{notice}</p>
      {!queue && !error && <p role="status">Cargando casos…</p>}
      {queue && <div className="grid items-start gap-3 min-[850px]:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section aria-label="Bandeja de reportes">
          <ul className="grid gap-2.5">{queue.cases.map(item => <li key={item.id}
            className={`rounded-2xl border bg-white p-4 [overflow-wrap:anywhere] ${selected?.id === item.id ? "border-[#3730A3] ring-1 ring-inset ring-[#3730A3]" : "border-[#e4e3f1]"}`}>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1"><Badge category={item.category} />
              <small className="text-[#525270]">{shortDate.format(new Date(item.date))}</small></div>
            <h2 className="font-bold">{item.title}</h2><p className="my-2 text-sm text-[#525270]">{item.summary}</p>
            {item.clarifying && <p className="mb-2 text-xs font-semibold text-amber-800">En aclaración</p>}
            <button aria-label={`Revisar: ${item.title}`} onClick={() => {
              select(item.id);
              if (window.matchMedia("(max-width: 849px)").matches) setOverlay({ kind: "detail", item });
            }} className={outline + " w-full py-1.5 text-sm"}>Revisar</button>
          </li>)}</ul>
          {!queue.cases.length && <p className="rounded-xl border border-[#e4e3f1] bg-white p-5">No quedan casos pendientes en esta categoría.</p>}
          <Pagination page={page} total={queue.total} onPage={p => navigate(category, p)} />
        </section>
        {selected && <aside aria-label="Detalle del reporte" className="sticky top-4 hidden rounded-2xl border-2 border-[#3730A3] bg-white p-4 min-[850px]:block">{detail(selected, false)}</aside>}
      </div>}
    </>}
    {overlay?.kind === "audit" && <Modal title="Auditoría de moderación" onClose={close}><AuditLog initialCategory={category} /></Modal>}
    {overlay?.kind === "detail" && <Modal title={overlay.item.title} onClose={close}>{detail(overlay.item, true)}</Modal>}
    {overlay?.kind === "decision" && <Modal title={actionLabel[overlay.action]} onClose={close}>
      <DecisionForm item={overlay.item} action={overlay.action} busy={saving} error={decisionError} onConfirm={confirm} onCancel={close} /></Modal>}
  </div>;
}
