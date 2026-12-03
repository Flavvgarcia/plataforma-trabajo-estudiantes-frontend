export const categoriasAuditoria = ["Reseñas", "Vacantes", "Usuarios", "IA"] as const;
export type CategoriaAuditoria = (typeof categoriasAuditoria)[number];

type RolActorAuditoria = "admin" | "empresa" | "sistema";
type ValorJson = string | number | boolean | null | ValorJson[] | { [clave: string]: ValorJson };

export interface EventoAuditoria {
  id: string;
  actor_id: string;
  actor_nombre: string;
  actor_rol: RolActorAuditoria;
  accion: string;
  entidad: string;
  entidad_id: string;
  entidad_nombre: string;
  motivo: string;
  detalle: { descripcion: string; [clave: string]: ValorJson };
  creado_en: string;
  objeto: string;
  categoria: CategoriaAuditoria;
}

const idPorRol: Record<RolActorAuditoria, string> = {
  admin: "10000000-0000-4000-8000-000000000001",
  empresa: "10000000-0000-4000-8000-000000000002",
  sistema: "10000000-0000-4000-8000-000000000003",
};

function idEntidad(numero: number) {
  return `20000000-0000-4000-8000-${String(numero).padStart(12, "0")}`;
}

// Agregados diarios de la maqueta, independientes de la muestra de la bitácora.
export const resumenAuditoria = {
  eventosHoy: 128,
  accionesAdministracion: 14,
  eventosSensibles: 3,
};

const ejemplos: EventoAuditoria[] = [
  {
    id: "1",
    actor_id: idPorRol.admin,
    actor_nombre: "María García",
    actor_rol: "admin",
    accion: "Eliminó reseña",
    entidad: "resena",
    entidad_id: idEntidad(884),
    entidad_nombre: "Reseña de Ana López sobre Nova Software",
    motivo: "Reporte de contenido confirmado",
    detalle: {
      descripcion: "La reseña se retiró después de revisar un reporte de contenido.",
      estado_anterior: "publicada",
      estado_nuevo: "eliminada",
    },
    creado_en: "2026-11-20T10:42:00.000Z",
    objeto: "Reseña #884",
    categoria: "Reseñas",
  },
  {
    id: "2",
    actor_id: idPorRol.sistema,
    actor_nombre: "Sistema de Talented",
    actor_rol: "sistema",
    accion: "Retiró CV generado por IA",
    entidad: "cv",
    entidad_id: idEntidad(1203),
    entidad_nombre: "CV de Daniela Pérez",
    motivo: "Solicitud de la persona titular",
    detalle: {
      descripcion: "El sistema retiró la versión del CV generada por inteligencia artificial a solicitud de su titular.",
      generado_por_ia: true,
    },
    creado_en: "2026-11-20T09:12:00.000Z",
    objeto: "CV #1203",
    categoria: "IA",
  },
  {
    id: "3",
    actor_id: idPorRol.admin,
    actor_nombre: "María García",
    actor_rol: "admin",
    accion: "Cerró vacante",
    entidad: "vacante",
    entidad_id: idEntidad(61),
    entidad_nombre: "Desarrollador frontend",
    motivo: "Fin del periodo de postulación",
    detalle: {
      descripcion: "La vacante pasó a estado cerrado y dejó de recibir postulaciones.",
      estado_anterior: "abierta",
      estado_nuevo: "cerrada",
    },
    creado_en: "2026-11-19T17:05:00.000Z",
    objeto: "Vacante #61",
    categoria: "Vacantes",
  },
  {
    id: "4",
    actor_id: idPorRol.admin,
    actor_nombre: "María García",
    actor_rol: "admin",
    accion: "Aprobó reporte",
    entidad: "reporte",
    entidad_id: idEntidad(52),
    entidad_nombre: "Reporte sobre la reseña de Ana López",
    motivo: "Revisión de moderación completada",
    detalle: {
      descripcion: "El equipo de moderación revisó y aprobó el reporte sobre una reseña.",
      estado_nuevo: "aprobado",
    },
    creado_en: "2026-11-19T12:30:00.000Z",
    objeto: "Reporte #52",
    categoria: "Reseñas",
  },
  {
    id: "5",
    actor_id: idPorRol.admin,
    actor_nombre: "María García",
    actor_rol: "admin",
    accion: "Suspendió cuenta",
    entidad: "usuario",
    entidad_id: idEntidad(8841),
    entidad_nombre: "Carlos Ramírez",
    motivo: "Incumplimiento detectado en la revisión de actividad",
    detalle: {
      descripcion: "Se suspendió el acceso a la cuenta al concluir la revisión de actividad.",
      estado_nuevo: "suspendida",
    },
    creado_en: "2026-11-18T16:18:00.000Z",
    objeto: "Usuario #8841",
    categoria: "Usuarios",
  },
  {
    id: "6",
    actor_id: idPorRol.empresa,
    actor_nombre: "Nova Software",
    actor_rol: "empresa",
    accion: "Publicó vacante",
    entidad: "vacante",
    entidad_id: idEntidad(64),
    entidad_nombre: "Analista de datos",
    motivo: "Apertura del periodo de postulación",
    detalle: {
      descripcion: "La empresa publicó la vacante y habilitó la recepción de postulaciones.",
      estado_anterior: "borrador",
      estado_nuevo: "abierta",
    },
    creado_en: "2026-11-18T11:02:00.000Z",
    objeto: "Vacante #64",
    categoria: "Vacantes",
  },
  {
    id: "7",
    actor_id: idPorRol.sistema,
    actor_nombre: "Sistema de Talented",
    actor_rol: "sistema",
    accion: "Regeneró curso SQL",
    entidad: "curso",
    entidad_id: idEntidad(31),
    entidad_nombre: "Fundamentos de SQL",
    motivo: "Actualización del contenido del curso",
    detalle: {
      descripcion: "El sistema generó una nueva versión del contenido del curso de SQL.",
      generado_por_ia: true,
    },
    creado_en: "2026-11-17T15:40:00.000Z",
    objeto: "Curso #31",
    categoria: "IA",
  },
  {
    id: "8",
    actor_id: idPorRol.admin,
    actor_nombre: "María García",
    actor_rol: "admin",
    accion: "Restableció contraseña",
    entidad: "usuario",
    entidad_id: idEntidad(2210),
    entidad_nombre: "Andrea Martínez",
    motivo: "Solicitud de recuperación de acceso",
    detalle: {
      descripcion: "Se inició el restablecimiento de contraseña solicitado por la persona titular de la cuenta.",
      estado: "solicitado",
    },
    creado_en: "2026-11-17T09:55:00.000Z",
    objeto: "Usuario #2210",
    categoria: "Usuarios",
  },
];

const diaMs = 24 * 60 * 60 * 1000;
const inicioDeHoy = Date.UTC(2026, 10, 20);
const inicioDeSemana = inicioDeHoy - 6 * diaMs;
const totalSemanal = 1204;
const fechaUltimoEjemplo = Date.parse(ejemplos[ejemplos.length - 1].creado_en);

// Veinte registros anteriores permiten ampliar el periodo de consulta a un mes.
const anteriores = Array.from({ length: totalSemanal - ejemplos.length + 20 }, (_, indice) => {
  const base = ejemplos[indice % ejemplos.length];
  const numeroEvento = ejemplos.length + indice + 1;
  const numeroEntidad = 10_000 + numeroEvento;
  const fecha = numeroEvento <= totalSemanal
    ? fechaUltimoEjemplo - (indice + 1) * 4 * 60_000
    : inicioDeSemana - (numeroEvento - totalSemanal) * diaMs;
  return {
    ...base,
    id: String(numeroEvento),
    entidad_id: idEntidad(numeroEntidad),
    creado_en: new Date(fecha).toISOString(),
    objeto: base.objeto.replace(/#\d+$/, `#${numeroEntidad}`),
  };
});

export const eventosAuditoria: EventoAuditoria[] = [...ejemplos, ...anteriores];

const formatoDia = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export function formatearFechaAuditoria(fecha: string) {
  return `${formatoDia.format(new Date(fecha))} ${fecha.slice(11, 16)}`;
}

function normalizarBusqueda(texto: string) {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function filtrarEventosAuditoria(
  dias: number,
  categoria: "Todas" | CategoriaAuditoria,
  busqueda: string,
): EventoAuditoria[] {
  const desde = inicioDeHoy - (dias - 1) * diaMs;
  const termino = normalizarBusqueda(busqueda.trim());
  return eventosAuditoria.filter((evento) =>
    Date.parse(evento.creado_en) >= desde &&
    (categoria === "Todas" || evento.categoria === categoria) &&
    normalizarBusqueda(`${evento.actor_rol} ${evento.actor_nombre} ${evento.objeto} ${evento.entidad_nombre}`).includes(termino),
  );
}
