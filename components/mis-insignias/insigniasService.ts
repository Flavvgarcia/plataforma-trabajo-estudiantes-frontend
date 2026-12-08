import { insignia as fallbackInsignia } from "./data";
import type { Insignia } from "./types";

const ACCESS_TOKEN_STORAGE_KEY = "talented_access_token";
const INSIGNIAS_PROXY_URL = "/mis-insignias/insignias-api";

export interface BackendInsignia {
  id: string;
  habilidad_id: string;
  habilidad: string;
  categoria: string;
  curso: string | null;
  curso_id_externo: string | null;
  nivel_acreditado: number | null;
  resultado: number;
  contenido_cubierto: string | null;
  codigo_verificacion: string;
  publica: boolean;
  emitida_en: string;
}

export interface FetchInsigniasResult {
  source: "api" | "fallback";
  items: Insignia[];
}

export interface UpdateVisibilityResult {
  ok: boolean;
  synced: boolean;
  insignia?: Insignia;
  error?: string;
}

function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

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
  if (known[normalized]) return known[normalized];

  const words = nombreHabilidad
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return nombreHabilidad.slice(0, 3).toUpperCase();
}

function formatNivel(
  nivelAcreditado: number | null,
  categoria: string,
): string {
  if (!nivelAcreditado) return "básico";
  if (categoria === "idioma") {
    const mcer = ["A1", "A2", "B1", "B2", "C1", "C2"];
    return mcer[nivelAcreditado - 1] ?? `nivel ${nivelAcreditado}`;
  }
  const niveles: Record<number, string> = {
    1: "básico",
    2: "intermedio",
    3: "avanzado",
    4: "profesional",
    5: "experto",
  };
  return niveles[nivelAcreditado] ?? `nivel ${nivelAcreditado}`;
}

export function mapBackendInsignia(raw: BackendInsignia): Insignia {
  return {
    id: raw.id,
    titulo: raw.curso?.trim() || `Dominio de ${raw.habilidad}`,
    habilidad: {
      id: raw.habilidad_id,
      nombre: raw.habilidad,
      siglas: buildSiglas(raw.habilidad),
    },
    emisor: "Talented",
    nivel: formatNivel(raw.nivel_acreditado, raw.categoria),
    fechaObtencion: raw.emitida_en,
    resultado: Math.round(raw.resultado),
    resultadoMinimo: 80,
    visibilidad: raw.publica ? "publica" : "privada",
    vacanteId: fallbackInsignia.vacanteId,
    codigoVerificacion: raw.codigo_verificacion,
    contenidoCubierto: raw.contenido_cubierto,
  };
}

export async function fetchMisInsignias(): Promise<FetchInsigniasResult> {
  const token = getAccessToken();
  if (!token) {
    return { source: "fallback", items: [fallbackInsignia] };
  }

  try {
    const response = await fetch(INSIGNIAS_PROXY_URL, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return { source: "fallback", items: [fallbackInsignia] };
    }

    const data = (await response.json()) as BackendInsignia[];
    if (!Array.isArray(data)) {
      return { source: "fallback", items: [fallbackInsignia] };
    }

    return {
      source: "api",
      items: data.map(mapBackendInsignia),
    };
  } catch {
    return { source: "fallback", items: [fallbackInsignia] };
  }
}

export async function updateInsigniaVisibility(
  insigniaId: string,
  publica: boolean,
): Promise<UpdateVisibilityResult> {
  const token = getAccessToken();
  if (!token || insigniaId === fallbackInsignia.id) {
    return { ok: true, synced: false };
  }

  try {
    const response = await fetch(
      `${INSIGNIAS_PROXY_URL}/${encodeURIComponent(insigniaId)}`,
      {
        method: "PATCH",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ publica }),
      },
    );

    if (!response.ok) {
      if (response.status >= 500) {
        return {
          ok: false,
          synced: false,
          error: "El servicio no está disponible en este momento. Intenta más tarde.",
        };
      }
      let detail = "No pudimos actualizar la visibilidad de tu insignia.";
      try {
        const err = (await response.json()) as { detail?: string };
        if (err.detail) detail = err.detail;
      } catch {
        // Usar mensaje por defecto.
      }
      return { ok: false, synced: false, error: detail };
    }

    const updated = (await response.json()) as BackendInsignia;
    return {
      ok: true,
      synced: true,
      insignia: mapBackendInsignia(updated),
    };
  } catch {
    return {
      ok: false,
      synced: false,
      error: "No se pudo conectar con el servidor.",
    };
  }
}
