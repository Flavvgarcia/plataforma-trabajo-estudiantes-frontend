import { getStoredAccessToken } from "@/components/auth/authService";
import type { Course, CourseDetail, CourseStatus } from "./data";

const apiBase = "/admin/cursos/cursos-api";

export class CoursesError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredAccessToken();
  if (!token) throw new CoursesError("Inicia sesión para administrar cursos.", 401);

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("Authorization", "Bearer " + token);

  const response = await fetch(apiBase + path, { ...init, headers, cache: "no-store" });
  if (response.ok) return await response.json() as T;
  if (response.status === 401) throw new CoursesError("La sesión expiró. Vuelve a iniciar sesión.", 401);
  if (response.status === 403) throw new CoursesError("Necesitas una cuenta activa de administración.", 403);

  const body = await response.json().catch(() => null) as { detail?: unknown } | null;
  const message = typeof body?.detail === "string" ? body.detail : "No se pudo completar la operación de cursos.";
  throw new CoursesError(message, response.status);
}

export function listCourses(signal: AbortSignal) {
  return request<Course[]>("", { signal });
}

export function readCourse(id: Course["id_externo"], signal: AbortSignal) {
  return request<CourseDetail>("/detalle?" + new URLSearchParams({ id }), { signal });
}

export function updateCourseStatus(id: Course["id"], estado: CourseStatus, motivo: string) {
  return request<Course>("/" + encodeURIComponent(id) + "/estado", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ estado, motivo }),
  });
}
