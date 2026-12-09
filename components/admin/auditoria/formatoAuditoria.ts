import type { EventoAuditoria } from "./auditoriaService";

export const formatoNumero = new Intl.NumberFormat("es-MX");

const formatoFecha = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});

const entidades = new Map([
  ["resena", "Reseña"], ["reporte_resena", "Reporte de reseña"],
  ["cv_generado", "CV adaptado"], ["cv_archivo", "Archivo de CV"],
  ["gap", "Brecha de habilidades"],
]);

export function formatearFechaAuditoria(fecha: string) {
  return formatoFecha.format(new Date(fecha));
}

export function etiquetaAuditoria(codigo: string) {
  return (codigo.charAt(0).toUpperCase() + codigo.slice(1)).replaceAll("_", " ");
}

export function etiquetaEntidad(entidad: string) {
  return entidades.get(entidad) ?? etiquetaAuditoria(entidad);
}

export function etiquetaObjeto({ detalle, entidad }: EventoAuditoria) {
  if (detalle && typeof detalle === "object" && !Array.isArray(detalle)) {
    const titulo = detalle.titulo;
    if (typeof titulo === "string" && titulo.trim()) return titulo;
  }
  return etiquetaEntidad(entidad);
}

export function crearCsvAuditoria(eventos: EventoAuditoria[]) {
  const filas = [
    ["ID del evento", "Fecha y hora (UTC)", "Actor", "ID del actor", "Rol del actor",
      "Acción", "Tipo de recurso", "ID del recurso", "Motivo", "Detalle"],
    ...eventos.map((evento) => [
      evento.id,
      new Date(evento.creado_en).toISOString(),
      evento.actor,
      evento.actor_id,
      evento.actor_rol,
      evento.accion,
      evento.entidad,
      evento.entidad_id,
      evento.motivo,
      JSON.stringify(evento.detalle),
    ]),
  ];

  return filas.map((fila) => fila.map((valor) => {
    const texto = String(valor ?? "");
    // Conserva como texto los campos que una hoja de cálculo interpretaría como fórmulas.
    const seguro = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(texto) ? `'${texto}` : texto;
    return `"${seguro.replaceAll('"', '""')}"`;
  }).join(",")).join("\r\n");
}
