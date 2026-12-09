import { getStoredAccessToken } from "@/components/auth/authService";
import type { Insignia } from "./types";

const INSIGNIAS_PROXY_URL = "/mis-insignias/insignias-api";

interface BackendInsignia {
  id: string;
  habilidad: string;
  categoria: string;
  curso: string | null;
  nivel_acreditado: number | null;
  resultado: number;
  codigo_verificacion: string;
  publica: boolean;
  emitida_en: string;
}

export type InsigniasResult<T> =
  | { status: "success"; data: T }
  | { status: "session-required" | "forbidden" | "error"; message: string };

function buildSiglas(nombreHabilidad: string): string {
  const known: Record<string, string> = {
    typescript: "TS",
    javascript: "JS",
    python: "PY",
    sql: "SQL",
    docker: "DK",
    react: "RE",
    "node.js": "NJ",
    git: "GIT",
  };
  const normalized = nombreHabilidad.trim().toLowerCase();
  if (Object.hasOwn(known, normalized)) return known[normalized];

  const words = normalized.split(/\s+/);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return normalized.slice(0, 3).toUpperCase();
}

function formatNivel(nivel: number | null, categoria: string): string | null {
  if (!nivel) return null;
  const niveles =
    categoria === "idioma"
      ? ["A1", "A2", "B1", "B2", "C1", "C2"]
      : ["básico", "intermedio", "avanzado", "profesional", "experto"];
  return niveles[nivel - 1] ?? null;
}

function mapBackendInsignia(value: unknown): Insignia {
  if (!value || typeof value !== "object") {
    throw new Error("Insignia inválida");
  }

  const raw = value as Partial<BackendInsignia>;
  if (
    typeof raw.id !== "string" || !raw.id ||
    typeof raw.habilidad !== "string" || !raw.habilidad.trim() ||
    typeof raw.resultado !== "number" || !Number.isFinite(raw.resultado) ||
    typeof raw.publica !== "boolean" ||
    typeof raw.emitida_en !== "string" || !Number.isFinite(Date.parse(raw.emitida_en))
  ) {
    throw new Error("Insignia inválida");
  }

  const habilidad = raw.habilidad.trim();
  const curso = typeof raw.curso === "string" ? raw.curso.trim() : "";
  return {
    id: raw.id,
    titulo: curso || `Dominio de ${habilidad}`,
    habilidad: { nombre: habilidad, siglas: buildSiglas(habilidad) },
    emisor: "Talented",
    nivel: formatNivel(raw.nivel_acreditado ?? null, raw.categoria ?? ""),
    fechaObtencion: raw.emitida_en,
    resultado: raw.resultado,
    visibilidad: raw.publica ? "publica" : "privada",
    codigoVerificacion:
      typeof raw.codigo_verificacion === "string" ? raw.codigo_verificacion : undefined,
  };
}

async function requestInsignias<T>(
  path: string,
  init: RequestInit,
  parse: (data: unknown) => T,
  fallbackError: string,
): Promise<InsigniasResult<T>> {
  const token = getStoredAccessToken();
  if (!token) {
    return { status: "session-required", message: "Inicia sesión para consultar tus insignias." };
  }

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${INSIGNIAS_PROXY_URL}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });
  } catch {
    return { status: "error", message: "No se pudo conectar con el servicio de insignias." };
  }

  if (response.status === 401) {
    return { status: "session-required", message: "Tu sesión expiró. Vuelve a iniciar sesión." };
  }
  if (response.status === 403) {
    return { status: "forbidden", message: "Inicia sesión con una cuenta de estudiante activa." };
  }
  if (response.status >= 500) {
    return { status: "error", message: "El servicio de insignias no está disponible. Intenta de nuevo." };
  }
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { detail?: unknown } | null;
    const detail = typeof payload?.detail === "string" ? payload.detail.trim() : "";
    return { status: "error", message: detail || fallbackError };
  }

  try {
    return { status: "success", data: parse(await response.json()) };
  } catch {
    return { status: "error", message: "El servicio de insignias devolvió una respuesta inválida." };
  }
}

export function fetchMisInsignias(signal?: AbortSignal): Promise<InsigniasResult<Insignia[]>> {
  return requestInsignias(
    "",
    { signal },
    (data) => {
      if (!Array.isArray(data)) throw new Error("Lista de insignias inválida");
      return data.map(mapBackendInsignia);
    },
    "No pudimos consultar tus insignias.",
  );
}

export function updateInsigniaVisibility(
  insigniaId: string,
  publica: boolean,
): Promise<InsigniasResult<Insignia>> {
  return requestInsignias(
    `/${encodeURIComponent(insigniaId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publica }),
    },
    (data) => {
      const insignia = mapBackendInsignia(data);
      if (insignia.id !== insigniaId) throw new Error("La insignia no coincide");
      return insignia;
    },
    "No pudimos actualizar la visibilidad de tu insignia.",
  );
}
