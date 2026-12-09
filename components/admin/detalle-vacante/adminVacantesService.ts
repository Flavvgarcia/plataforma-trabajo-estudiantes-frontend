import { getStoredAccessToken } from "@/components/auth/authService";
import {
  MOCK_ADMIN_VACANTES,
  type AdminVacante,
  type AdminVacanteEstado,
} from "./mockAdminVacantes";

const API_URL = "/admin/detalle-vacante/vacantes-api";

interface AdminVacanteApi {
  id: string;
  titulo: string;
  resumen: string | null;
  descripcion?: string | null;
  estado_mx: string | null;
  ciudad: string | null;
  modalidad: "remoto" | "hibrido" | "presencial";
  tipo: "residencia" | "practicas" | "primer_empleo";
  estado: "vigente" | "pausada" | "vencida" | "retirada";
  publicada_en: string;
  vence_en: string | null;
  empresa: string | null;
  empresa_verificada?: boolean;
  coincidencias_calculadas?: number;
  habilidades?: Array<{ id: string; nombre: string }>;
}

function authHeaders(): HeadersInit {
  const token = getStoredAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function formatDate(iso: string | null): string {
  if (!iso) return "Sin fecha";
  return new Date(iso).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function mapEstadoFromApi(estado: AdminVacanteApi["estado"]): AdminVacanteEstado {
  if (estado === "vigente") return "activa";
  if (estado === "retirada") return "retirada";
  return "pendiente";
}

function mapEstadoToApi(
  estado: AdminVacanteEstado
): "vigente" | "pausada" | "retirada" {
  if (estado === "activa") return "vigente";
  if (estado === "retirada") return "retirada";
  return "pausada";
}

function mapVacante(raw: AdminVacanteApi): AdminVacante {
  const modalidadMap: Record<
    AdminVacanteApi["modalidad"],
    AdminVacante["modalidad"]
  > = {
    remoto: "Remoto",
    hibrido: "Híbrido",
    presencial: "Presencial",
  };
  const ubicacion =
    raw.modalidad === "remoto"
      ? "Remoto"
      : [raw.ciudad, raw.estado_mx].filter(Boolean).join(", ") || "Sin ubicación";

  return {
    id: raw.id,
    titulo: raw.titulo,
    empresa: raw.empresa ?? "Fuente externa",
    empresaVerificada: Boolean(raw.empresa_verificada),
    ubicacion,
    modalidad: modalidadMap[raw.modalidad] ?? "Híbrido",
    tipo:
      raw.tipo === "primer_empleo"
        ? "Primer empleo"
        : "Residencia profesional",
    salario: "No especificado",
    publicada: formatDate(raw.publicada_en),
    cierre: formatDate(raw.vence_en),
    postulaciones: raw.coincidencias_calculadas ?? 0,
    estado: mapEstadoFromApi(raw.estado),
    descripcion: raw.descripcion ?? raw.resumen ?? "Sin descripción disponible.",
    habilidades: (raw.habilidades ?? []).map((h) => h.nombre),
    historial: [],
  };
}

export async function listarAdminVacantes(): Promise<{
  vacantes: AdminVacante[];
  fromApi: boolean;
}> {
  try {
    const res = await fetch(`${API_URL}/admin/vacantes?por_pagina=50`, {
      headers: authHeaders(),
      cache: "no-store",
    });
    if (!res.ok) return { vacantes: MOCK_ADMIN_VACANTES, fromApi: false };
    const data = (await res.json()) as { vacantes?: AdminVacanteApi[] };
    const list = (data.vacantes ?? []).map(mapVacante);
    return { vacantes: list, fromApi: true };
  } catch {
    return { vacantes: MOCK_ADMIN_VACANTES, fromApi: false };
  }
}

export async function obtenerAdminVacanteDetalle(
  id: string
): Promise<AdminVacante | null> {
  try {
    const res = await fetch(
      `${API_URL}/admin/vacantes/${encodeURIComponent(id)}`,
      { headers: authHeaders(), cache: "no-store" }
    );
    if (!res.ok) return null;
    const raw = (await res.json()) as AdminVacanteApi;
    return mapVacante(raw);
  } catch {
    return null;
  }
}

export async function cambiarEstadoAdminVacante(
  id: string,
  nuevoEstado: AdminVacanteEstado,
  motivo: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(
      `${API_URL}/admin/vacantes/${encodeURIComponent(id)}/estado`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify({
          estado: mapEstadoToApi(nuevoEstado),
          motivo,
        }),
      }
    );
    if (!res.ok) {
      const err = (await res.json().catch(() => null)) as {
        detail?: string;
      } | null;
      return {
        ok: false,
        error: err?.detail ?? "No se pudo actualizar el estado en el servidor.",
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Sin conexión con el servidor backend." };
  }
}
