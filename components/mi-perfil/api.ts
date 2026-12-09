import {
  type CambiosPerfilPayload,
  type CatalogHabilidad,
  type CvArchivoItem,
  type CvExtraidoResumen,
  EMPTY_PROFILE,
  type EstudioItem,
  type EstudioPayload,
  type ExperienciaItem,
  type ExperienciaPayload,
  type HabilidadItem,
  type ProfileErrorCode,
  type StudentProfile,
  type VisibilidadSettings,
} from "./types";

const ACCESS_TOKEN_STORAGE_KEY = "talented_access_token";
const PROXY_BASE = "/mi-perfil/perfil-api";

interface FastApiValidationItem {
  msg?: string;
}

export interface ApiResult<T> {
  ok: boolean;
  data?: T;
  errorCode?: ProfileErrorCode;
  message?: string;
}

function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function classifyErrorCode(status: number): ProfileErrorCode {
  if (status === 401) return "UNAUTHENTICATED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 413) return "PAYLOAD_TOO_LARGE";
  if (status === 415) return "UNSUPPORTED_MEDIA";
  if (status === 422) return "VALIDATION_ERROR";
  if (status === 503) return "MISSING_API_URL";
  if (status === 502) return "NETWORK_ERROR";
  return "UNKNOWN_ERROR";
}

async function extractErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const data = (await response.json()) as {
      detail?: string | FastApiValidationItem[];
    };
    if (typeof data.detail === "string" && data.detail.trim()) {
      return data.detail.trim();
    }
    if (Array.isArray(data.detail) && data.detail.length > 0) {
      const messages = data.detail
        .map((item) => item.msg?.replace(/^Value error,\s*/i, "").trim())
        .filter((msg): msg is string => Boolean(msg));
      if (messages.length > 0) {
        return messages.join(" ");
      }
    }
  } catch {
    // Respuesta sin JSON válido.
  }
  return fallback;
}

function unauthenticatedResult<T>(message: string): ApiResult<T> {
  return {
    ok: false,
    errorCode: "UNAUTHENTICATED",
    message,
  };
}

function normalizeProfile(raw: Partial<StudentProfile>): StudentProfile {
  return {
    ...EMPTY_PROFILE,
    ...raw,
    visibilidad: {
      ...EMPTY_PROFILE.visibilidad,
      ...raw.visibilidad,
    },
    estudios: Array.isArray(raw.estudios) ? raw.estudios : [],
    experiencias: Array.isArray(raw.experiencias) ? raw.experiencias : [],
    habilidades: Array.isArray(raw.habilidades) ? raw.habilidades : [],
    idiomas: Array.isArray(raw.idiomas) ? raw.idiomas : [],
    insignias: Array.isArray(raw.insignias)
      ? raw.insignias.map((insignia) => ({
          ...insignia,
          habilidad_nombre: insignia.habilidad ?? insignia.habilidad_nombre,
          curso_titulo: insignia.curso ?? insignia.curso_titulo,
        }))
      : [],
  };
}

async function requestJson<T>(
  path: string,
  init: RequestInit,
  fallbackError: string,
  isVoid = false,
): Promise<ApiResult<T>> {
  const token = getAccessToken();
  if (!token) {
    return unauthenticatedResult(
      "Inicia sesión con una cuenta de estudiante para gestionar tu perfil.",
    );
  }

  try {
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${token}`);
    if (!headers.has("Accept")) {
      headers.set("Accept", "application/json");
    }

    const response = await fetch(`${PROXY_BASE}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });

    if (!response.ok) {
      const errorCode = classifyErrorCode(response.status);
      const defaultMsg =
        errorCode === "FORBIDDEN"
          ? "Tu cuenta actual no tiene permisos de estudiante. Inicia sesión como estudiante."
          : fallbackError;
      return {
        ok: false,
        errorCode,
        message: await extractErrorMessage(response, defaultMsg),
      };
    }

    if (isVoid || response.status === 204) {
      return { ok: true };
    }

    const data = (await response.json()) as T;
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      errorCode: "NETWORK_ERROR",
      message:
        "No se pudo conectar con el servidor de Talented. Verifica que el backend esté activo.",
    };
  }
}

export async function fetchStudentProfile(): Promise<ApiResult<StudentProfile>> {
  const res = await requestJson<Partial<StudentProfile>>(
    "/perfil",
    { method: "GET" },
    "No se pudo cargar tu perfil.",
  );
  if (!res.ok || !res.data) {
    return {
      ok: false,
      errorCode: res.errorCode,
      message: res.message,
    };
  }
  return { ok: true, data: normalizeProfile(res.data) };
}

export async function patchStudentProfile(
  cambios: CambiosPerfilPayload,
): Promise<ApiResult<StudentProfile>> {
  const res = await requestJson<Partial<StudentProfile>>(
    "/perfil",
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cambios),
    },
    "No se pudieron guardar los cambios del perfil.",
  );
  if (!res.ok || !res.data) {
    return { ok: false, errorCode: res.errorCode, message: res.message };
  }
  return { ok: true, data: normalizeProfile(res.data) };
}

export async function updateVisibility(
  visibilidad: VisibilidadSettings,
): Promise<ApiResult<VisibilidadSettings>> {
  return requestJson<VisibilidadSettings>(
    "/perfil/visibilidad",
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(visibilidad),
    },
    "No se pudo actualizar la privacidad de tu perfil.",
  );
}

export async function createEstudio(
  payload: EstudioPayload,
): Promise<ApiResult<EstudioItem>> {
  return requestJson<EstudioItem>(
    "/perfil/estudios",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "No se pudo agregar el estudio.",
  );
}

export async function updateEstudio(
  id: string,
  payload: EstudioPayload,
): Promise<ApiResult<EstudioItem>> {
  return requestJson<EstudioItem>(
    `/perfil/estudios/${id}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "No se pudo actualizar el estudio.",
  );
}

export async function deleteEstudio(id: string): Promise<ApiResult<void>> {
  return requestJson<void>(
    `/perfil/estudios/${id}`,
    { method: "DELETE" },
    "No se pudo eliminar el estudio.",
    true,
  );
}

export async function createExperiencia(
  payload: ExperienciaPayload,
): Promise<ApiResult<ExperienciaItem>> {
  return requestJson<ExperienciaItem>(
    "/perfil/experiencias",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "No se pudo agregar la experiencia.",
  );
}

export async function updateExperiencia(
  id: string,
  payload: ExperienciaPayload,
): Promise<ApiResult<ExperienciaItem>> {
  return requestJson<ExperienciaItem>(
    `/perfil/experiencias/${id}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "No se pudo actualizar la experiencia.",
  );
}

export async function deleteExperiencia(id: string): Promise<ApiResult<void>> {
  return requestJson<void>(
    `/perfil/experiencias/${id}`,
    { method: "DELETE" },
    "No se pudo eliminar la experiencia.",
    true,
  );
}

export async function searchCatalogHabilidades(
  q: string,
  categoria?: CatalogHabilidad["categoria"],
  limite = 25,
): Promise<ApiResult<CatalogHabilidad[]>> {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  if (categoria) params.set("categoria", categoria);
  params.set("limite", String(limite));
  const query = params.toString();
  return requestJson<CatalogHabilidad[]>(
    `/habilidades${query ? `?${query}` : ""}`,
    { method: "GET" },
    "No se pudo consultar el catálogo de habilidades.",
  );
}

export async function assignHabilidad(
  habilidadId: string,
  payload: { nivel?: number | null; evidencia?: string | null },
): Promise<ApiResult<HabilidadItem>> {
  return requestJson<HabilidadItem>(
    `/perfil/habilidades/${habilidadId}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "No se pudo guardar la habilidad.",
  );
}

export async function removeHabilidad(
  habilidadId: string,
): Promise<ApiResult<void>> {
  return requestJson<void>(
    `/perfil/habilidades/${habilidadId}`,
    { method: "DELETE" },
    "No se pudo quitar la habilidad.",
    true,
  );
}

export async function listStudentCvs(): Promise<ApiResult<CvArchivoItem[]>> {
  return requestJson<CvArchivoItem[]>(
    "/perfil/cv",
    { method: "GET" },
    "No se pudo consultar la lista de CVs.",
  );
}

export async function uploadStudentCv(
  file: File,
): Promise<ApiResult<CvArchivoItem>> {
  const token = getAccessToken();
  if (!token) {
    return unauthenticatedResult(
      "Inicia sesión con una cuenta de estudiante para subir tu CV.",
    );
  }

  try {
    const formData = new FormData();
    formData.append("archivo", file, file.name);

    const response = await fetch(`${PROXY_BASE}/perfil/cv`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        ok: false,
        errorCode: classifyErrorCode(response.status),
        message: await extractErrorMessage(
          response,
          "No se pudo subir el archivo PDF.",
        ),
      };
    }

    const data = (await response.json()) as CvArchivoItem;
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      errorCode: "NETWORK_ERROR",
      message:
        "No se pudo conectar con el servidor de Talented para subir tu CV.",
    };
  }
}

export async function processCurrentCv(): Promise<
  ApiResult<{
    tarea_id: string;
    extraido: CvExtraidoResumen;
    perfil: StudentProfile;
  }>
> {
  const res = await requestJson<{
    tarea_id: string;
    extraido: CvExtraidoResumen;
    perfil: Partial<StudentProfile>;
  }>(
    "/perfil/cv/procesar",
    { method: "POST" },
    "No se pudo extraer información del CV.",
  );

  if (!res.ok || !res.data) {
    return { ok: false, errorCode: res.errorCode, message: res.message };
  }

  return {
    ok: true,
    data: {
      tarea_id: res.data.tarea_id,
      extraido: res.data.extraido,
      perfil: normalizeProfile(res.data.perfil),
    },
  };
}

export async function downloadStudentCv(
  cvId: string,
  filename: string,
): Promise<ApiResult<void>> {
  const token = getAccessToken();
  if (!token) {
    return unauthenticatedResult(
      "Inicia sesión para descargar tu archivo de CV.",
    );
  }

  try {
    const response = await fetch(`${PROXY_BASE}/perfil/cv/${cvId}/archivo`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        ok: false,
        errorCode: classifyErrorCode(response.status),
        message: await extractErrorMessage(
          response,
          "No se pudo descargar el archivo PDF.",
        ),
      };
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || "cv.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    return { ok: true };
  } catch {
    return {
      ok: false,
      errorCode: "NETWORK_ERROR",
      message: "No se pudo descargar el CV desde el servidor.",
    };
  }
}

export async function deleteStudentCv(cvId: string): Promise<ApiResult<void>> {
  return requestJson<void>(
    `/perfil/cv/${cvId}`,
    { method: "DELETE" },
    "No se pudo eliminar el CV.",
    true,
  );
}
