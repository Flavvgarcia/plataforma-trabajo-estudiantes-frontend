import { getStoredAccessToken } from "@/components/auth/authService";
import type { Resume, ResumeSummary } from "./resume";

export class ResumeError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

async function request(path: string, options: RequestInit = {}) {
  const token = getStoredAccessToken();
  if (!token) throw new ResumeError("Inicia sesión para ver tus CV.", 401);
  const headers = new Headers({ Authorization: `Bearer ${token}` });
  if (options.body) headers.set("Content-Type", "application/json");
  const response = await fetch(`/api/cv-adaptados${path}`, { ...options, headers, cache: "no-store" });
  if (response.ok) return response;
  const error = await response.json().catch(() => null);
  const message = response.status === 401 ? "Tu sesión venció. Inicia sesión de nuevo."
    : response.status === 403 ? "Mis CVs requiere una cuenta de estudiante."
    : typeof error?.detail === "string" ? error.detail : "No se pudo completar la operación.";
  throw new ResumeError(message, response.status);
}

export async function listResumes(signal: AbortSignal): Promise<ResumeSummary[]> {
  return (await request("", { signal })).json();
}

export async function readVacancyTitle(id: string, signal: AbortSignal): Promise<string> {
  const response = await request(`/vacantes/${id}`, { signal });
  const vacancy: { titulo: string } = await response.json();
  return vacancy.titulo;
}

export async function readResume(id: string, signal?: AbortSignal): Promise<Resume> {
  return (await request(`/${id}`, { signal })).json();
}

export async function createResume(vacanteId: string | null): Promise<Resume> {
  return (await request("", {
    method: "POST", body: JSON.stringify({ vacante_id: vacanteId }),
  })).json();
}

export async function approveResume(id: string): Promise<Resume> {
  return (await request(`/${id}/aprobar`, { method: "POST" })).json();
}

export async function downloadResume(cv: Resume, extension: "pdf" | "docx") {
  const response = await request(`/${cv.id}/${extension}`);
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  const name = [cv.contenido.datos.nombre || "Talented", cv.contenido.vacante?.titulo]
    .filter(Boolean).join("-").replace(/[^\p{L}\p{N} _-]/gu, "").slice(0, 130);
  link.download = `CV-${name}-v${cv.version}.${extension}`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
