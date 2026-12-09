import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { actionLabel, reports, type Report, type Outcome } from "./mockReports";
import type { Decision } from "./moderationStore";
import { outline, primary } from "./ReportDetail";

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => { const dialog = ref.current; dialog?.showModal(); return () => dialog?.close(); }, []);
  return <dialog ref={ref} aria-labelledby={id} onCancel={onClose} className="fixed inset-0 m-auto max-h-[88dvh] w-[min(94vw,560px)] overflow-y-auto rounded-2xl border border-[#deddf1] bg-white p-5 text-[#12122B] shadow-xl backdrop:bg-[#15152a]/40">
    <div className="mb-4 flex items-center justify-between gap-3"><h2 id={id} className="text-xl font-bold">{title}</h2>
      <button onClick={onClose} aria-label="Cerrar ventana" className="cursor-pointer rounded-lg p-2 hover:bg-[#eeedfc]"><X size={19} /></button></div>
    {children}
  </dialog>;
}

export function DecisionForm({ report, action, onCancel, onConfirm }: {
  report: Report; action: Outcome; onCancel: () => void; onConfirm: (note: string) => void;
}) {
  const [note, setNote] = useState("");
  const clarify = action === "clarify";
  const destructive = action === "remove" || action === "withdraw";
  const required = clarify || destructive;
  return <form className="grid gap-4" onSubmit={e => { e.preventDefault(); if (!required || note.trim()) onConfirm(note); }}>
    <p className="font-semibold">{report.title}</p>
    <label className="grid gap-1.5 text-sm font-semibold">{clarify ? "¿Qué necesitas aclarar?" : required ? "Motivo de la decisión" : "Nota de la decisión (opcional)"}
      <textarea required={required} maxLength={500} rows={3} value={note} onChange={e => setNote(e.target.value)}
        className="resize-y rounded-xl border border-[#aaa8bf] p-3 font-normal" /></label>
    <div className="flex flex-wrap justify-end gap-2"><button type="button" onClick={onCancel} className={outline}>Cancelar</button>
      <button disabled={required && !note.trim()} className={primary + " disabled:cursor-not-allowed disabled:opacity-50"}>{clarify ? "Guardar solicitud" : "Confirmar"}</button></div>
  </form>;
}

export function AuditLog({ events }: { events: Decision[] }) {
  return events.length ? <ol className="grid gap-2">{events.map((event, i) => {
      const report = reports.find(r => r.id === event.reportId)!;
      return <li key={i} className="rounded-xl border border-[#e4e3f1] p-3">
        <p className="text-xs text-[#525270]">{new Date(event.at).toLocaleString("es-MX")} · {report.id}</p>
        <p className="mt-1 font-bold">{report.title}</p><p className="text-sm">{actionLabel(event.outcome, report.category)}</p>
        {event.note && <p className="mt-1 text-sm break-words text-[#525270]">{event.note}</p>}
      </li>;
    })}</ol> : <p className="rounded-xl bg-[#f7f6fc] p-4">Aún no hay decisiones registradas.</p>;
}
