"use client";

import { useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, ListFilter } from "lucide-react";
import { actionLabel, categories, reports, type Category, type Outcome, type Report } from "./mockReports";
import { recordDecision, summary, useModeration } from "./moderationStore";
import { ModerationNav } from "./ModerationNav";
import { Badge, outline, ReportDetail } from "./ReportDetail";
import { AuditLog, DecisionForm, Modal } from "./ModerationDialog";

type Filter = Category | "all";
type Overlay = { kind: "audit" } | { kind: "detail"; report: Report } |
  { kind: "decision"; report: Report; outcome: Outcome; fromMobile: boolean };
const filters: Category[] = ["review", "ai", "vacancy"];
const perPage = 5;
const dateFormat = new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "short" });
const updateDay = (notify: () => void) => { const timer = window.setInterval(notify, 60000); return () => window.clearInterval(timer); };
const today = () => new Date().setHours(0, 0, 0, 0);

export default function ModerationPanel() {
  const { started, events, temporary } = useModeration();
  const day = useSyncExternalStore(updateDay, today, () => 0);
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, select] = useState(reports[0].id);
  const [page, setPage] = useState(0);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [notice, setNotice] = useState("");
  const latest = (id: string) => events.find(e => e.reportId === id);
  const open = reports.filter(r => { const e = latest(r.id); return !e || e.outcome === "clarify"; });
  const filtered = open.filter(r => filter === "all" || r.category === filter);
  const last = Math.max(0, Math.ceil(filtered.length / perPage) - 1);
  const current = Math.min(page, last);
  const visible = filtered.slice(current * perPage, (current + 1) * perPage);
  const selected = visible.find(r => r.id === selectedId) ?? visible[0];
  const totals = summary(started, events, day);
  const stats = [
    ["Pendientes", open.length, "text-[#bf5300]"],
    ["Resueltos esta semana", totals.resolved, "text-[#16803b]"],
    ["Tiempo promedio", totals.average, "text-[#3730A3]"],
  ];
  function changeFilter(value: Filter) { setFilter(value); setPage(0); setNotice(""); }
  function review(report: Report) {
    select(report.id);
    if (window.matchMedia("(max-width: 849px)").matches) setOverlay({ kind: "detail", report });
  }
  function cancelDecision() {
    setOverlay(overlay?.kind === "decision" && overlay.fromMobile ? { kind: "detail", report: overlay.report } : null);
  }
  function confirm(note: string) {
    if (overlay?.kind !== "decision") return;
    const { report, outcome } = overlay;
    const saved = recordDecision(report, outcome, note);
    setNotice(saved ? `Decisión guardada: ${report.title}.` : "El caso ya cambió. Revisa su estado actualizado.");
    setOverlay(null);
  }
  function detail(report: Report, mobile: boolean) {
    return <ReportDetail report={report} latest={latest(report.id)}
      onAction={outcome => setOverlay({ kind: "decision", report, outcome, fromMobile: mobile })} />;
  }

  return <div lang="es" className="min-h-dvh bg-[#f7f6fc] font-sans leading-snug text-[#12122B] min-[850px]:grid min-[850px]:grid-cols-[clamp(180px,20.5vw,264px)_minmax(0,1fr)]">
    <ModerationNav />
    <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 min-[1050px]:p-7">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-[28px] leading-tight font-bold tracking-tight sm:text-[32px]">Moderación</h1>
          <p className="text-sm text-[#525270]">Reportes pendientes de revisión</p></div>
        <button onClick={() => setOverlay({ kind: "audit" })} className={outline + " text-sm"}>Ver auditoría</button>
      </header>
      <dl className="mb-4 grid grid-cols-3 gap-2 sm:gap-3">
        {stats.map(([label, value, color]) => <div key={label} className="min-w-0 rounded-2xl border border-[#e4e3f1] bg-white p-2.5 sm:p-4">
          <dt className="text-xs text-[#525270] sm:text-sm">{label}</dt><dd className={`mt-1 text-2xl font-bold sm:text-3xl ${color}`}>{value}</dd>
        </div>)}
      </dl>
      <div role="group" aria-label="Filtrar reportes" className="mb-4 flex flex-wrap items-center gap-2">
        {filters.map(key => <button key={key} aria-pressed={filter === key} onClick={() => changeFilter(key)}
          className={outline + " text-sm aria-pressed:bg-[#3730A3] aria-pressed:text-white"}>
          {categories[key].plural} · {open.filter(r => r.category === key).length}
        </button>)}
        <button aria-pressed={filter === "all"} onClick={() => changeFilter("all")}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-2 text-sm text-[#525270] hover:bg-[#eeedfc] aria-pressed:font-bold aria-pressed:text-[#3730A3]">
          <ListFilter size={15} aria-hidden="true" />Todos</button>
      </div>
      <p role="status" className="mb-3 rounded-lg bg-[#eeedfc] px-3 py-2 text-sm text-[#3730A3] empty:hidden">{notice}</p>
      {temporary && <p className="mb-3 text-sm text-amber-800">El navegador solo conservará las decisiones hasta recargar esta página.</p>}
      <div className="grid items-start gap-3 min-[850px]:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section aria-label="Bandeja de reportes">
          <ul className="grid gap-2.5">{visible.map(report => <li key={report.id}
            className={`rounded-2xl border bg-white p-4 ${selected?.id === report.id ? "border-[#3730A3] ring-1 ring-inset ring-[#3730A3]" : "border-[#e4e3f1]"}`}>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1"><Badge category={report.category} />
              <small className="text-[#525270]">{started ? dateFormat.format(started - report.ageHours * 3600000) : "—"}</small></div>
            <h2 className="font-bold">{report.title}</h2><p className="my-2 text-sm text-[#525270]">{report.summary}</p>
            {latest(report.id) && <p className="mb-2 text-xs font-semibold text-amber-800">En aclaración</p>}
            <button aria-label={`Revisar: ${report.title}`} onClick={() => review(report)} className={outline + " w-full py-1.5 text-sm"}>Revisar</button>
          </li>)}</ul>
          {!visible.length && <p className="rounded-xl border border-[#e4e3f1] bg-white p-5">No quedan reportes pendientes en esta categoría.</p>}
          {filtered.length > 0 && <div className="mt-3 flex items-center justify-between gap-2 text-sm text-[#525270]">
            <span>{current * perPage + 1}–{Math.min(filtered.length, (current + 1) * perPage)} de {filtered.length} reportes</span>
            {last > 0 && <div className="flex gap-2">
              <button aria-label="Página anterior" disabled={!current} onClick={() => setPage(current - 1)} className={outline + " p-1.5"}><ChevronLeft size={18} /></button>
              <button aria-label="Página siguiente" disabled={current === last} onClick={() => setPage(current + 1)} className={outline + " p-1.5"}><ChevronRight size={18} /></button>
            </div>}
          </div>}
        </section>
        {selected && <aside aria-label="Detalle del reporte" className="sticky top-4 hidden rounded-2xl border-2 border-[#3730A3] bg-white p-4 min-[850px]:block">{detail(selected, false)}</aside>}
      </div>
      {overlay?.kind === "audit" && <Modal title="Auditoría de moderación" onClose={() => setOverlay(null)}><AuditLog events={events} /></Modal>}
      {overlay?.kind === "detail" && <Modal title={overlay.report.title} onClose={() => setOverlay(null)}>{detail(overlay.report, true)}</Modal>}
      {overlay?.kind === "decision" && <Modal title={actionLabel(overlay.outcome, overlay.report.category)} onClose={cancelDecision}>
        <DecisionForm report={overlay.report} action={overlay.outcome} onConfirm={confirm} onCancel={cancelDecision} /></Modal>}
    </main>
  </div>;
}
