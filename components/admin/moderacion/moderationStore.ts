import { useEffect, useSyncExternalStore } from "react";
import { actions, reports, type Outcome, type Report, weeklyBaseline } from "./mockReports";

export interface Decision {
  reportId: string;
  outcome: Outcome;
  note: string;
  at: number;
}
interface Session { started: number; events: Decision[] }

const key = "talented:admin:moderacion:demo:v1";
const changed = "talented-moderacion-change";
let memory: string | null = null;
const empty: Session = { started: 0, events: [] };

function snapshot() {
  if (memory !== null) return memory;
  try { return localStorage.getItem(key); } catch { return null; }
}
function parse(raw: string | null): Session {
  try {
    const state = raw && JSON.parse(raw);
    if (state && Number.isFinite(state.started) && state.started > 0 &&
        Array.isArray(state.events) && state.events.every((e: Decision) => {
          const report = reports.find(r => r.id === e?.reportId);
          return report && actions[report.category].includes(e.outcome) &&
            Number.isFinite(e.at) && typeof e.note === "string";
        })) return state;
  } catch { /* Recuperar la demo si el navegador contiene datos inválidos. */ }
  return empty;
}
function persist(session: Session) {
  const raw = JSON.stringify(session);
  try { localStorage.setItem(key, raw); memory = null; }
  catch { memory = raw; }
  window.dispatchEvent(new Event(changed));
}
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(changed, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(changed, callback);
  };
}
export function useModeration() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  useEffect(() => {
    if (!parse(snapshot()).started) persist({ started: Date.now(), events: [] });
  }, []);
  return { ...parse(raw), temporary: memory !== null };
}
export function recordDecision(report: Report, outcome: Outcome, note: string) {
  const session = parse(snapshot());
  const previous = session.events.find(e => e.reportId === report.id);
  if ((previous && previous.outcome !== "clarify") || (previous && outcome === "clarify"))
    return false;
  persist({ started: session.started || Date.now(), events: [
    { reportId: report.id, outcome, note: note.trim(), at: Date.now() }, ...session.events,
  ] });
  return true;
}
export function summary(started: number, events: Decision[], now: number) {
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  const includeBaseline = !started || started >= monday.getTime();
  const closed = events.filter(e => e.outcome !== "clarify" && e.at >= monday.getTime());
  const resolved = (includeBaseline ? weeklyBaseline.resolved : 0) + closed.length;
  const hours = closed.reduce((total, e) => {
    const report = reports.find(r => r.id === e.reportId)!;
    return total + Math.max(0, report.ageHours + (e.at - started) / 3600000);
  }, includeBaseline ? weeklyBaseline.totalHours : 0);
  return { resolved, average: resolved ? Math.round(hours / resolved) + " h" : "—" };
}
