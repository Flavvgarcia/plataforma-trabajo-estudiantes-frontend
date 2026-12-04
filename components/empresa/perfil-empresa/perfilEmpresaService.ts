import {
  ALLOWED_LOGO_TYPES,
  INITIAL_COMPANY_PROFILE,
  MAX_LOGO_BYTES,
} from "./mockPerfilEmpresa";
import type {
  CompanyProfile,
  CompanyProfileFormValues,
  LogoUploadResult,
  SaveCompanyProfileResult,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const STORAGE_KEY = "talented.empresa.perfil-empresa.v1";

function readLocalProfile(): CompanyProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CompanyProfile>;
    return {
      ...INITIAL_COMPANY_PROFILE,
      ...parsed,
    };
  } catch {
    return null;
  }
}

function writeLocalProfile(profile: CompanyProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignorar errores de cuota/privacidad en modo demo local.
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("No se pudo leer la imagen."));
      }
    };
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.readAsDataURL(file);
  });
}

export async function fetchCompanyProfile(): Promise<CompanyProfile> {
  const localFallback = readLocalProfile() ?? INITIAL_COMPANY_PROFILE;

  if (!API_BASE_URL) {
    return localFallback;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/empresa/perfil`, {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "include",
    });

    if (!response.ok) {
      return localFallback;
    }

    const data = (await response.json()) as Partial<CompanyProfile>;
    return {
      ...INITIAL_COMPANY_PROFILE,
      ...data,
    };
  } catch {
    return localFallback;
  }
}

export async function saveCompanyProfile(
  current: CompanyProfile,
  values: CompanyProfileFormValues,
): Promise<SaveCompanyProfileResult> {
  const updated: CompanyProfile = {
    ...current,
    name: values.name.trim(),
    sector: values.sector.trim(),
    size: values.size.trim(),
    city: values.city.trim(),
    website: values.website.trim(),
    description: values.description.trim(),
    logoUrl: values.logoUrl,
  };

  if (!API_BASE_URL) {
    writeLocalProfile(updated);
    return {
      ok: true,
      synced: false,
      profile: updated,
      message: "Cambios guardados correctamente.",
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/empresa/perfil`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify(updated),
    });

    if (!response.ok) {
      writeLocalProfile(updated);
      return {
        ok: true,
        synced: false,
        profile: updated,
        message: "Cambios guardados localmente.",
      };
    }

    const serverData = (await response.json()) as Partial<CompanyProfile>;
    const merged: CompanyProfile = { ...updated, ...serverData };
    writeLocalProfile(merged);
    return {
      ok: true,
      synced: true,
      profile: merged,
      message: "Cambios guardados correctamente.",
    };
  } catch {
    writeLocalProfile(updated);
    return {
      ok: true,
      synced: false,
      profile: updated,
      message: "Cambios guardados localmente.",
    };
  }
}

export async function uploadCompanyLogo(file: File): Promise<LogoUploadResult> {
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

  if (API_BASE_URL) {
    try {
      const formData = new FormData();
      formData.append("logo", file);
      const response = await fetch(`${API_BASE_URL}/empresa/perfil/logo`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      if (response.ok) {
        const data = (await response.json()) as { logoUrl?: string };
        if (data.logoUrl) {
          return { ok: true, logoUrl: data.logoUrl };
        }
      }
    } catch {
      // Fallback a previsualización local cuando el backend no está activo.
    }
  }

  try {
    const dataUrl = await fileToDataUrl(file);
    return { ok: true, logoUrl: dataUrl };
  } catch {
    return {
      ok: false,
      error: "No se pudo cargar la imagen seleccionada. Intenta con otra.",
    };
  }
}
