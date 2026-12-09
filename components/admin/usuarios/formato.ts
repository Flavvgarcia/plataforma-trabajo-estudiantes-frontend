import type { EstadoUsuario, RolUsuario, TipoRegistro } from "./types";

// Zona fija para que el servidor y el navegador formateen igual (evita errores de hidratación).
const ZONA = "America/Mexico_City";
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

function partes(iso: string) {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: ZONA,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return { anio: get("year"), mes: get("month"), dia: get("day"), hora: get("hour"), min: get("minute") };
}

const dd = (n: number) => String(n).padStart(2, "0");

/** "02 nov" */
export function fechaCorta(iso: string) {
  const { dia, mes } = partes(iso);
  return `${dd(dia)} ${MESES[mes - 1]}`;
}

/** "02 nov 2026" */
export function fechaLarga(iso: string) {
  const { dia, mes, anio } = partes(iso);
  return `${dd(dia)} ${MESES[mes - 1]} ${anio}`;
}

/**
 * "hoy, 09:14" o "28 nov 2026, 14:40".
 * `ahora` llega desde un useEffect (Cache Components no permite leer new Date() en el prerender);
 * mientras es null se muestra la fecha completa.
 */
export function fechaAcceso(iso: string | null, ahora: Date | null) {
  if (!iso) return "Nunca";
  const f = partes(iso);
  const hora = `${dd(f.hora)}:${dd(f.min)}`;
  const h = ahora ? partes(ahora.toISOString()) : null;
  if (h && f.anio === h.anio && f.mes === h.mes && f.dia === h.dia) return `hoy, ${hora}`;
  return `${fechaLarga(iso)}, ${hora}`;
}

/** En la UI, el rol "reclutador" se muestra como "Empresa". */
export const ETIQUETA_ROL: Record<RolUsuario, string> = {
  estudiante: "Estudiante",
  reclutador: "Empresa",
  administrador: "Administrador",
};

/** Se muestra cuando el backend todavía no envía el dato. */
export const SIN_DATO = "—";

export const ETIQUETA_REGISTRO: Record<TipoRegistro, string> = {
  google: "Google",
  correo: "Correo",
  sin_dato: SIN_DATO,
};

export const ESTILO_ESTADO: Record<EstadoUsuario, { label: string; className: string }> = {
  activo: { label: "Activo", className: "bg-[#E7F6EC] text-[#1F7A3E]" },
  suspendido: { label: "Suspendido", className: "bg-[#FDECEC] text-[#B42318]" },
  pendiente_borrado: { label: "Por borrar", className: "bg-[#FFF4E0] text-[#9A5B00]" },
};
