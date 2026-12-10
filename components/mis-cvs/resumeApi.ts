import { apiFetch, apiJson, ApiError, cuerpoJson } from "@/lib/api";
import type { Resume, ResumeSummary } from "./resume";

export class ResumeError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

function traducir(error: unknown): ResumeError {
  if (error instanceof ApiError) {
    const message = error.status === 401 ? "Tu sesión venció. Inicia sesión de nuevo."
      : error.status === 403 ? "Mis CVs requiere una cuenta de estudiante."
      : error.message;
    return new ResumeError(message, error.status);
  }
  return new ResumeError("No se pudo completar la operación.", 0);
}

async function cv<T>(path: string, options: RequestInit = {}): Promise<T> {
  try {
    return await apiJson<T>(`/cv-adaptados${path}`, options);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw traducir(error);
  }
}

export function listResumes(signal: AbortSignal): Promise<ResumeSummary[]> {
  return cv("", { signal });
}

export async function readVacancyTitle(id: string, signal: AbortSignal): Promise<string> {
  try {
    const vacancy = await apiJson<{ titulo: string }>(`/vacantes/${encodeURIComponent(id)}`, { signal });
    return vacancy.titulo;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw traducir(error);
  }
}

export function readResume(id: string, signal?: AbortSignal): Promise<Resume> {
  return cv(`/${id}`, { signal });
}

export function createResume(vacanteId: string | null): Promise<Resume> {
  return cv("", cuerpoJson({ vacante_id: vacanteId }));
}

export function approveResume(id: string): Promise<Resume> {
  return cv(`/${id}/aprobar`, { method: "POST" });
}

/** Reemplaza el contenido de un borrador. */
export function updateResume(id: string, contenido: Resume["contenido"]): Promise<Resume> {
  return cv(`/${id}`, cuerpoJson({ contenido }, "PUT"));
}

export function deleteResume(id: string): Promise<void> {
  return cv(`/${id}`, { method: "DELETE" });
}

export async function downloadResume(resume: Resume, extension: "pdf" | "docx") {
  // El PDF lo genera el backend; el Word, el servidor de Next.js (`/api/cv-word/{id}`).
  const response = extension === "pdf"
    ? await apiFetch(`/cv-adaptados/${resume.id}/pdf`)
    : await apiFetch(`/cv-word/${resume.id}`);
  if (!response.ok) throw traducir(new ApiError("No se pudo descargar el CV.", response.status));
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  const name = [resume.contenido.datos.nombre || "Talented", resume.contenido.vacante?.titulo]
    .filter(Boolean).join("-").replace(/[^\p{L}\p{N} _-]/gu, "").slice(0, 130);
  link.download = `CV-${name}-v${resume.version}.${extension}`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
