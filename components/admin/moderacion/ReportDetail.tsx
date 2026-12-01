import { actionLabel, actions, categories, type Category, type Outcome, type Report } from "./mockReports";
import type { Decision } from "./moderationStore";

export const outline = "cursor-pointer rounded-xl border-2 border-[#3730A3] bg-white px-3 py-2 font-bold text-[#3730A3] hover:bg-[#eeedfc] disabled:cursor-default disabled:opacity-50";
export const primary = "cursor-pointer rounded-xl border-2 border-[#3730A3] bg-[#3730A3] px-3 py-2 font-bold text-white hover:bg-[#29237e]";
const badges = { review: "bg-[#eeedfc] text-[#3730A3]", ai: "bg-[#fff3dc] text-[#714000]", vacancy: "bg-[#eeeef7] text-[#4a4a68]" };

export function Badge({ category }: { category: Category }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${badges[category]}`}>{categories[category].label}</span>;
}

interface Props { report: Report; latest?: Decision; onAction: (action: Outcome) => void }
export function ReportDetail({ report, latest, onAction }: Props) {
  const meta = categories[report.category];
  return <div className="grid gap-3">
    <h2 className="text-lg leading-tight font-bold">{meta.heading}</h2>
    <div className="flex gap-2"><Badge category={report.category} />
      <span className="rounded-full bg-[#fff3dc] px-2.5 py-1 text-xs font-semibold text-[#714000]">{latest ? "En aclaración" : "Pendiente"}</span>
    </div>
    <dl className="grid gap-1.5">
      {[[report.category === "ai" ? "Caso" : "Empresa", report.category === "ai" ? report.title : report.company],
        ["Reportada por", report.reporter], ["Motivo", report.reason]].map(([key, value]) => (
        <div key={key} className="flex items-baseline justify-between gap-2"><dt className="shrink-0 text-sm text-[#525270]">{key}</dt><dd className="text-right font-bold">{value}</dd></div>
      ))}
    </dl>
    <div className="rounded-xl bg-[#f7f6fc] p-3"><p className="mb-1 text-xs font-medium text-[#525270]">{meta.field}</p><p>“{report.evidence}”</p></div>
    {latest && <p className="rounded-lg bg-amber-50 p-2 text-sm break-words"><strong>Aclaración solicitada:</strong> {latest.note}</p>}
    {actions[report.category].map((action, index) => <button key={action} type="button" disabled={action === "clarify" && !!latest}
      className={index === 0 ? primary : action === "remove" || action === "withdraw" ? "cursor-pointer rounded-xl border-2 border-red-600 px-3 py-2 font-bold text-red-700 hover:bg-red-50" : outline}
      onClick={() => onAction(action)}>{actionLabel(action, report.category)}</button>)}
    <p className="text-xs text-[#525270]">Toda decisión queda en el registro de auditoría.</p>
  </div>;
}
