import { actionLabel, type Action, type Case, type Category } from "./moderationApi";

export const outline = "cursor-pointer rounded-xl border-2 border-[#3730A3] bg-white px-3 py-2 font-bold text-[#3730A3] hover:bg-[#eeedfc] disabled:cursor-default disabled:opacity-50";
export const primary = "cursor-pointer rounded-xl border-2 border-[#3730A3] bg-[#3730A3] px-3 py-2 font-bold text-white hover:bg-[#29237e]";
const destructive = "rounded-xl border-2 border-red-600 px-3 py-2 font-bold text-red-700 hover:bg-red-50";

export function Badge({ category }: { category: Category }) {
  return <span className="inline-flex rounded-full bg-[#eeedfc] px-2.5 py-1 text-xs font-semibold text-[#3730a3]">
    {category === "review" ? "Reseña" : "Vacante"}
  </span>;
}

export function ReportDetail({ item, onAction }: { item: Case; onAction: (action: Action) => void }) {
  const review = item.category === "review";
  const actions: Action[] = review ? ["mantener", "pedir_aclaracion", "eliminar"] : ["vigente", "retirada"];
  const rows = review
    ? [["Empresa", item.company], ["Reportada por", item.reporter], ["Motivo", item.summary]]
    : [["Puesto", item.title], ["Empresa", item.company]];
  return <div className="grid gap-3 [overflow-wrap:anywhere]">
    <h2 className="text-lg font-bold">{review ? "Reseña reportada" : "Vacante vencida"}</h2>
    <div className="flex gap-2"><Badge category={item.category} />
      <span className="rounded-full bg-[#fff3dc] px-2.5 py-1 text-xs font-semibold text-[#714000]">
        {review ? (item.clarifying ? "En aclaración" : "Pendiente") : "Vencida"}
      </span>
    </div>
    <dl className="grid gap-1.5">{rows.map(([label, value]) => <div key={label} className="flex justify-between gap-2">
      <dt className="shrink-0 text-sm text-[#525270]">{label}</dt><dd className="text-right font-bold">{value || "Sin dato"}</dd></div>)}</dl>
    {item.evidence && <div className="rounded-xl bg-[#f7f6fc] p-3"><p className="mb-1 text-xs text-[#525270]">
      {review ? "Texto de la reseña" : "Detalle de la publicación"}</p><p className="whitespace-pre-line">{item.evidence}</p></div>}
    {item.question && <p className="rounded-lg bg-amber-50 p-2 text-sm"><strong>Pregunta al autor</strong><br />{item.question}</p>}
    {item.answer && <p className="rounded-lg bg-[#f7f6fc] p-2 text-sm"><strong>Respuesta del autor</strong><br />{item.answer}</p>}
    {actions.map((action, i) => <button key={action} type="button"
      disabled={action === "pedir_aclaracion" && item.clarifying && !item.answer}
      className={i === 0 ? primary : action === "eliminar" || action === "retirada" ? destructive : outline}
      onClick={() => onAction(action)}>{actionLabel[action]}</button>)}
    <p className="text-xs text-[#525270]">Toda decisión queda en el registro de auditoría.</p>
  </div>;
}
