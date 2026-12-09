import { EMPTY_COMPANY_PROFILE } from "./mockPerfilEmpresa";
import type {
  CompanyProfile,
  CompanyProfileErrorCode,
  CompanyProfileFormValues,
  FetchCompanyProfileResult,
  LogoUploadResult,
  SaveCompanyProfileResult,
} from "./types";

const ACCESS_TOKEN_STORAGE_KEY = "talented_access_token";
const PROFILE_PROXY_URL = "/empresa/perfil-empresa/perfil-api";
const LOGO_PROXY_URL = "/empresa/perfil-empresa/perfil-api/logo";
const ALLOWED_LOGO_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_LOGO_BYTES = 2 * 1024 * 1024;

interface BackendCompanyProfile {
  id: string;
  nombre: string;
  sector?: string | null;
  tamano?: string | null;
  ubicacion: string | null;
  sitio_web: string | null;
  descripcion: string | null;
  verificada: boolean;
  estado: string;
  tiene_logo: boolean;
  logo_url: string | null;
  calificacion: number;
  total_resenas: number;
}

interface FastApiValidationItem {
  msg?: string;
}

function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function revokeLogoObjectUrl(url: string | null): void {
  if (typeof window === "undefined") return;
  if (url && url.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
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

function classifyErrorCode(status: number): CompanyProfileErrorCode {
  if (status === 401) return "UNAUTHENTICATED";
  if (status === 403) return "FORBIDDEN";
  if (status === 422) return "VALIDATION_ERROR";
  if (status === 503) return "MISSING_API_URL";
  if (status === 502) return "NETWORK_ERROR";
  return "UNKNOWN_ERROR";
}

function mapBackendProfile(
  data: BackendCompanyProfile,
  logoUrl: string | null,
): CompanyProfile {
  return {
    id: data.id,
    name: data.nombre ?? "",
    sector: data.sector ?? "",
    size: data.tamano ?? "",
    city: data.ubicacion ?? "",
    website: data.sitio_web ?? "",
    description: data.descripcion ?? "",
    logoUrl,
    verified: Boolean(data.verificada),
    rating: Number.isFinite(data.calificacion) ? data.calificacion : 0,
    reviewsCount: Number.isFinite(data.total_resenas) ? data.total_resenas : 0,
  };
}

async function fetchLogoBlobUrl(
  token: string,
  empresaId: string,
): Promise<string | null> {
  if (!empresaId) return null;
  try {
    const url = `${LOGO_PROXY_URL}?empresaId=${encodeURIComponent(empresaId)}&t=${Date.now()}`;
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function fetchCompanyProfile(): Promise<FetchCompanyProfileResult> {
  const token = getAccessToken();
  if (!token) {
    return {
      ok: false,
      profile: EMPTY_COMPANY_PROFILE,
      errorCode: "UNAUTHENTICATED",
      message:
        "Inicia sesión con una cuenta de empresa para ver y editar el perfil.",
    };
  }

  try {
    const response = await fetch(PROFILE_PROXY_URL, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const code = classifyErrorCode(response.status);
      const fallback =
        code === "FORBIDDEN"
          ? "Tu cuenta actual no tiene permisos de empresa. Inicia sesión con una cuenta de empresa."
          : "No se pudo cargar el perfil de la empresa.";
      return {
        ok: false,
        profile: EMPTY_COMPANY_PROFILE,
        errorCode: code,
        message: await extractErrorMessage(response, fallback),
      };
    }

    const data = (await response.json()) as BackendCompanyProfile;
    const logoUrl = data.tiene_logo
      ? await fetchLogoBlobUrl(token, data.id)
      : null;

    return {
      ok: true,
      profile: mapBackendProfile(data, logoUrl),
    };
  } catch {
    return {
      ok: false,
      profile: EMPTY_COMPANY_PROFILE,
      errorCode: "NETWORK_ERROR",
      message:
        "No se pudo conectar con el servidor de Talented. Verifica que el backend esté activo.",
    };
  }
}

export async function saveCompanyProfile(
  current: CompanyProfile,
  values: CompanyProfileFormValues,
): Promise<SaveCompanyProfileResult> {
  const token = getAccessToken();
  if (!token) {
    return {
      ok: false,
      synced: false,
      profile: current,
      errorCode: "UNAUTHENTICATED",
      message: "Tu sesión expiró. Inicia sesión con una cuenta de empresa.",
    };
  }

  const payload = {
    nombre: values.name.trim(),
    sector: values.sector.trim() || null,
    tamano: values.size.trim() || null,
    ubicacion: values.city.trim() || null,
    sitio_web: values.website.trim() || null,
    descripcion: values.description.trim() || null,
  };

  try {
    const response = await fetch(PROFILE_PROXY_URL, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const code = classifyErrorCode(response.status);
      return {
        ok: false,
        synced: false,
        profile: current,
        errorCode: code,
        message: await extractErrorMessage(
          response,
          "No se pudieron guardar los cambios en el servidor.",
        ),
      };
    }

    const serverData = (await response.json()) as BackendCompanyProfile;
    const mapped = mapBackendProfile(
      serverData,
      serverData.tiene_logo ? values.logoUrl : null,
    );

    return {
      ok: true,
      synced: true,
      profile: mapped,
      message: "Cambios guardados correctamente.",
    };
  } catch {
    return {
      ok: false,
      synced: false,
      profile: current,
      errorCode: "NETWORK_ERROR",
      message:
        "No se pudo conectar con el servidor de Talented. Verifica que el backend esté activo.",
    };
  }
}

export async function uploadCompanyLogo(
  file: File,
  empresaId?: string,
): Promise<LogoUploadResult> {
  if (!ALLOWED_LOGO_TYPES.has(file.type)) {
    return {
      ok: false,
      error: "Formato no permitido. Selecciona una imagen PNG o JPG.",
    };
  }

  if (file.size > MAX_LOGO_BYTES) {
    return {
      ok: false,
      error: "La imagen supera el límite de 2 MB.",
    };
  }

  const token = getAccessToken();
  if (!token) {
    return {
      ok: false,
      error: "Inicia sesión con una cuenta de empresa para actualizar el logo.",
    };
  }

  try {
    const formData = new FormData();
    formData.append("archivo", file, file.name);

    const response = await fetch(LOGO_PROXY_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      return {
        ok: false,
        error: await extractErrorMessage(
          response,
          "No se pudo subir el logo al servidor.",
        ),
      };
    }

    let data: BackendCompanyProfile | null = null;
    if (response.status !== 204) {
      try {
        data = (await response.json()) as BackendCompanyProfile;
      } catch {
        data = null;
      }
    }

    const targetId = data?.id || empresaId || "";
    const logoUrl = await fetchLogoBlobUrl(token, targetId);
    return {
      ok: true,
      logoUrl,
      profile: data ? mapBackendProfile(data, logoUrl) : undefined,
    };
  } catch {
    return {
      ok: false,
      error:
        "No se pudo conectar con el servidor de Talented para subir el logo.",
    };
  }
}

export async function deleteCompanyLogo(): Promise<LogoUploadResult> {
  const token = getAccessToken();
  if (!token) {
    return {
      ok: false,
      error: "Inicia sesión con una cuenta de empresa para quitar el logo.",
    };
  }

  try {
    const response = await fetch(LOGO_PROXY_URL, {
      method: "DELETE",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return {
        ok: false,
        error: await extractErrorMessage(
          response,
          "No se pudo eliminar el logo en el servidor.",
        ),
      };
    }

    if (response.status === 204) {
      return {
        ok: true,
        logoUrl: null,
      };
    }

    const data = (await response.json()) as BackendCompanyProfile;
    return {
      ok: true,
      logoUrl: null,
      profile: mapBackendProfile(data, null),
    };
  } catch {
    return {
      ok: false,
      error:
        "No se pudo conectar con el servidor de Talented para eliminar el logo.",
    };
  }
}