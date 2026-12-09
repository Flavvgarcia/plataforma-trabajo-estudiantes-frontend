import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { categoryName, describeError, loadEvents, pageSize, type Action, type AuditEvent, type Case, type Category } from "./moderationApi";
import { outline, primary } from "./ReportDetail";

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => { const dialog = ref.current; dialog?.showModal(); return () => dialog?.close(); }, []);
  return <dialog ref={ref} aria-labelledby={id} onCancel={e => { e.preventDefault(); onClose(); }}
    className="fixed inset-0 m-auto max-h-[88dvh] w-[min(94vw,560px)] overflow-y-auto rounded-2xl border border-[#deddf1] bg-white p-5 text-[#12122B] shadow-xl backdrop:bg-[#15152a]/40">
    <div className="mb-4 flex items-center justify-between gap-3"><h2 id={id} className="text-xl font-bold">{title}</h2>
      <button onClick={onClose} aria-label="Cerrar ventana" className="cursor-pointer rounded-lg p-2 hover:bg-[#eeedfc]"><X size={19} /></button></div>
    {children}
  </dialog>;
}

export function DecisionForm({ item, action, busy, error, onConfirm, onCancel }: {
  item: Case; action: Action; busy: boolean; error: string; onConfirm: (note: string) => void; onCancel: () => void;
}) {
  const [note, setNote] = useState("");
  const clarify = action === "pedir_aclaracion";
  return <form className="grid gap-4" onSubmit={e => { e.preventDefault(); if (note.trim().length >= 5) onConfirm(note.trim()); }}>
    <p className="font-semibold">{item.title}</p>
    <label className="grid gap-1.5 text-sm font-semibold">{clarify ? "Pregunta para el autor" : "Motivo de la decisión"}
      <textarea required minLength={5} maxLength={item.category === "review" ? 1000 : 500} rows={3} disabled={busy}
        value={note} onChange={e => setNote(e.target.value)} className="resize-y rounded-xl border border-[#aaa8bf] p-3 font-normal" /></label>
    {action === "vigente" && <p className="text-sm text-[#525270]">Si la fecha de cierre ya pasó, la vigencia se extenderá 30 días.</p>}
    {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    <div className="flex flex-wrap justify-end gap-2"><button type="button" disabled={busy} onClick={onCancel} className={outline}>Cancelar</button>
      <button disabled={busy || note.trim().length < 5} className={primary + " disabled:opacity-50"}>{busy ? "Guardando…" : clarify ? "Guardar solicitud" : "Confirmar"}</button></div>
  </form>;
}

export function Pagination({ page, total, onPage }: { page: number; total: number; onPage: (page: number) => void }) {
  if (total <= pageSize) return null;
  return <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
    <button disabled={page <= 1} onClick={() => onPage(page - 1)} className={outline}>Anterior</button>
    <span>Página {page} de {Math.ceil(total / pageSize)}</span>
    <button disabled={page * pageSize >= total} onClick={() => onPage(page + 1)} className={outline}>Siguiente</button>
  </div>;
}

const eventLabels: Record<string, string> = {
  moderacion_mantener: "Reseña mantenida", moderacion_eliminar: "Reseña eliminada",
  moderacion_pedir_aclaracion: "Aclaración solicitada", admin_vacante_vigente: "Vacante reactivada",
  admin_vacante_retirada: "Vacante retirada", admin_vacante_pausada: "Vacante pausada", admin_vacante_vencida: "Vacante vencida",
};

export function AuditLog({ initialCategory }: { initialCategory: Category }) {
  const [category, setCategory] = useState(initialCategory);
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<{ total: number; eventos: AuditEvent[] } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const c = new AbortController();
    loadEvents(category, page, c.signal).then(result => {
      if (!c.signal.aborted) setData(result);
    }).catch(e => { if (!c.signal.aborted) setError(describeError(e).message); });
    return () => c.abort();
  }, [category, page, attempt]);

  function change(nextCategory: Category, nextPage: number) {
    setCategory(nextCategory); setPage(nextPage); setData(null); setError(""); setAttempt(n => n + 1);
  }
  return <div>
    <label className="mb-4 grid gap-1 text-sm font-bold">Historial de
      <select value={category} onChange={e => change(e.target.value as Category, 1)} className="rounded-lg border p-2">
        <option value="review">{categoryName.review}</option><option value="vacancy">Vacantes</option>
      </select></label>
    {error ? <p role="alert">{error} <button onClick={() => change(category, page)} className="underline">Reintentar</button></p>
      : !data ? <p role="status">Cargando auditoría…</p>
      : data.eventos.length ? <><ol className="grid gap-2">{data.eventos.map(event => <li key={event.id} className="rounded-xl border border-[#e4e3f1] p-3 [overflow-wrap:anywhere]">
        <p className="text-xs text-[#525270]">{new Date(event.creado_en).toLocaleString("es-MX")} · {event.actor}</p>
        <p className="mt-1 font-bold">{eventLabels[event.accion] || event.accion}</p>
        {event.motivo && <p className="my-1 text-sm">{event.motivo}</p>}
        <p className="text-xs text-[#525270]">{category === "review" ? "Reseña" : "Vacante"} · {event.entidad_id}</p>
      </li>)}</ol><Pagination page={page} total={data.total} onPage={p => change(category, p)} /></>
      : <p className="rounded-xl bg-[#f7f6fc] p-4">Aún no hay decisiones registradas.</p>}
  </div>;
}
