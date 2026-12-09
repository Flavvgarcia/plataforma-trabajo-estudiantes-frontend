export type AdminVacanteEstado = "activa" | "pendiente" | "reportada" | "retirada";

export interface HistorialAccion {
  id: string;
  fecha: string;
  autor: string;
  accion: string;
  nota?: string;
}

export interface AdminVacante {
  id: string;
  titulo: string;
  empresa: string;
  empresaVerificada: boolean;
  ubicacion: string;
  modalidad: "Remoto" | "Híbrido" | "Presencial";
  tipo: "Residencia profesional" | "Primer empleo";
  salario: string;
  publicada: string;
  cierre: string;
  postulaciones: number;
  estado: AdminVacanteEstado;
  descripcion: string;
  habilidades: string[];
  reporte?: {
    motivo: string;
    reportadoPor: string;
    detalle: string;
  };
  historial: HistorialAccion[];
}

export const ESTADO_META: Record<
  AdminVacanteEstado,
  { label: string; bg: string; text: string; border: string }
> = {
  activa: {
    label: "Activa",
    bg: "bg-[#EEF8F0]",
    text: "text-[#15803D]",
    border: "border-[#BBF7D0]",
  },
  pendiente: {
    label: "En revisión",
    bg: "bg-[#FFF8EA]",
    text: "text-[#B45309]",
    border: "border-[#FDE68A]",
  },
  reportada: {
    label: "Reportada",
    bg: "bg-[#FEF2F2]",
    text: "text-[#B42318]",
    border: "border-[#FECACA]",
  },
  retirada: {
    label: "Retirada",
    bg: "bg-[#F3F2F8]",
    text: "text-[#4A4A68]",
    border: "border-[#E4E3F1]",
  },
};

export const MOCK_ADMIN_VACANTES: AdminVacante[] = [
  {
    id: "VAC-101",
    titulo: "Desarrollador/a Frontend Jr.",
    empresa: "TechNova S.A.",
    empresaVerificada: true,
    ubicacion: "Morelia, Mich.",
    modalidad: "Híbrido",
    tipo: "Primer empleo",
    salario: "$12,000 – $15,000 MXN",
    publicada: "12 nov 2026",
    cierre: "30 nov 2026",
    postulaciones: 24,
    estado: "reportada",
    descripcion:
      "Buscamos estudiante de últimos semestres o recién egresado para construir interfaces accesibles en React y TypeScript junto al equipo de producto.",
    habilidades: ["React", "TypeScript", "Tailwind CSS", "Git"],
    reporte: {
      motivo: "Fecha de cierre superada",
      reportadoPor: "Revisión de vigencia",
      detalle:
        "La convocatoria superó su fecha límite (30 nov 2026) y continúa aceptando postulaciones.",
    },
    historial: [
      {
        id: "h-1",
        fecha: "01 dic 2026",
        autor: "Sistema",
        accion: "Marcada como reportada",
        nota: "Cierre vencido sin actualización de la empresa.",
      },
      {
        id: "h-2",
        fecha: "12 nov 2026",
        autor: "TechNova S.A.",
        accion: "Publicación creada",
      },
    ],
  },
  {
    id: "VAC-102",
    titulo: "Analista de Datos (Residencia)",
    empresa: "Datacorp MX",
    empresaVerificada: true,
    ubicacion: "Guadalajara, Jal.",
    modalidad: "Remoto",
    tipo: "Residencia profesional",
    salario: "$8,500 MXN apoyo",
    publicada: "20 nov 2026",
    cierre: "20 dic 2026",
    postulaciones: 18,
    estado: "activa",
    descripcion:
      "Participa en la limpieza de datos, automatización de tableros SQL y reportes semanales para clientes del sector retail.",
    habilidades: ["SQL", "Python", "Power BI", "Excel"],
    historial: [
      {
        id: "h-3",
        fecha: "21 nov 2026",
        autor: "Admin",
        accion: "Aprobada y verificada",
      },
    ],
  },
  {
    id: "VAC-103",
    titulo: "Diseñador/a UX/UI Jr.",
    empresa: "Estudio Lila",
    empresaVerificada: false,
    ubicacion: "CDMX",
    modalidad: "Remoto",
    tipo: "Primer empleo",
    salario: "Por definir",
    publicada: "28 nov 2026",
    cierre: "18 dic 2026",
    postulaciones: 7,
    estado: "pendiente",
    descripcion:
      "Apoyo en investigación con usuarios, wireframes y sistema de componentes en Figma para aplicaciones móviles educativas.",
    habilidades: ["Figma", "Prototipado", "Accesibilidad", "UX Research"],
    reporte: {
      motivo: "Empresa sin verificar y salario sin especificar",
      reportadoPor: "Control de calidad",
      detalle:
        "La publicación no incluye rango salarial numérico y la cuenta de empresa aún está en proceso de validación.",
    },
    historial: [
      {
        id: "h-4",
        fecha: "28 nov 2026",
        autor: "Estudio Lila",
        accion: "Enviada a revisión inicial",
      },
    ],
  },
  {
    id: "VAC-104",
    titulo: "Auxiliar de Redes y Soporte",
    empresa: "Nodo Sistemas",
    empresaVerificada: true,
    ubicacion: "Morelia, Mich.",
    modalidad: "Presencial",
    tipo: "Residencia profesional",
    salario: "$7,000 MXN apoyo",
    publicada: "05 nov 2026",
    cierre: "25 nov 2026",
    postulaciones: 11,
    estado: "retirada",
    descripcion:
      "Soporte técnico en sitio, mantenimiento preventivo de estaciones de trabajo y configuración básica de switches.",
    habilidades: ["Redes", "Linux", "Soporte técnico"],
    historial: [
      {
        id: "h-5",
        fecha: "26 nov 2026",
        autor: "Admin",
        accion: "Vacante retirada",
        nota: "Plazo vencido y vacante cubierta por la empresa.",
      },
    ],
  },
];
