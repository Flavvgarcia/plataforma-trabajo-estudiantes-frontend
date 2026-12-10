import type { IconName } from "@/components/icons/Icon";

export type NavItem = {
  href: string;
  label: string;
  /** Nombre corto para la barra inferior en móvil. */
  corto?: string;
  icon?: IconName;
  exact?: boolean;
};

/** Grupo del menú lateral; el primero va sin título. */
export type NavGrupo = { titulo?: string; items: NavItem[] };

export type SidebarVariant = "estudiante" | "empresa" | "admin";

/*
 * Estudiante: el orden sigue el recorrido de Talented.
 * Buscar (vacantes y empresas) → tu perfil (lo que ven las empresas) → aprender (cerrar el gap).
 */
export const estudianteGrupos: NavGrupo[] = [
  {
    items: [
      { href: "/inicio", label: "Inicio", icon: "inicio" },
      { href: "/vacantes", label: "Vacantes", icon: "vacantes" },
      { href: "/empresas", label: "Empresas", icon: "empresas" },
    ],
  },
  {
    titulo: "Tu perfil",
    items: [
      { href: "/mi-perfil", label: "Mi perfil", corto: "Perfil", icon: "mi_perfil" },
      { href: "/mis-cvs", label: "Mis CVs", icon: "mis_cvs" },
      { href: "/autoconocimiento", label: "Autoconocimiento", icon: "autoconocimiento" },
    ],
  },
  {
    titulo: "Aprende",
    items: [
      { href: "/mis-cursos", label: "Mis cursos", corto: "Cursos", icon: "mis_cursos" },
      { href: "/mis-insignias", label: "Mis insignias", icon: "mis_insignias" },
    ],
  },
];

export const empresaGrupos: NavGrupo[] = [
  {
    items: [
      { href: "/empresa/inicio", label: "Inicio", icon: "inicio" },
      { href: "/empresa/resumen", label: "Resumen", icon: "resumen" },
    ],
  },
  {
    titulo: "Reclutamiento",
    items: [
      { href: "/empresa/vacantes", label: "Vacantes", icon: "vacantes" },
      { href: "/empresa/candidatos", label: "Candidatos", icon: "candidatos" },
    ],
  },
  {
    titulo: "Tu empresa",
    items: [
      { href: "/empresa/perfil-empresa", label: "Perfil de empresa", corto: "Perfil", icon: "perfil_empresa" },
      { href: "/empresa/resenas", label: "Reseñas", icon: "resenas" },
    ],
  },
];

export const adminGrupos: NavGrupo[] = [
  {
    items: [
      { href: "/admin/inicio", label: "Inicio", icon: "inicio" },
      { href: "/admin/dashboard", label: "Dashboard", icon: "resumen" },
    ],
  },
  {
    titulo: "Contenido",
    items: [
      { href: "/admin/detalle-vacante", label: "Revisión de vacantes", corto: "Vacantes", icon: "vacantes" },
      { href: "/admin/moderacion", label: "Moderación", icon: "moderacion" },
      { href: "/admin/cursos", label: "Cursos", icon: "mis_cursos" },
    ],
  },
  {
    titulo: "Cuentas",
    items: [
      { href: "/admin/usuarios", label: "Usuarios", icon: "candidatos" },
      { href: "/admin/empresas", label: "Empresas", icon: "empresas" },
    ],
  },
  {
    titulo: "Seguridad",
    items: [{ href: "/admin/auditoria", label: "Auditoría", icon: "auditoria" }],
  },
];

export const gruposPorVariante: Record<SidebarVariant, NavGrupo[]> = {
  estudiante: estudianteGrupos,
  empresa: empresaGrupos,
  admin: adminGrupos,
};

/** Lo que va fijo en la barra inferior en móvil; el resto queda en «Más». */
export const barraMovil: Record<SidebarVariant, string[]> = {
  estudiante: ["/inicio", "/vacantes", "/mis-cursos", "/mi-perfil"],
  empresa: ["/empresa/inicio", "/empresa/vacantes", "/empresa/candidatos", "/empresa/perfil-empresa"],
  admin: ["/admin/inicio", "/admin/detalle-vacante", "/admin/moderacion", "/admin/usuarios"],
};

const aplanar = (g: NavGrupo[]) => g.flatMap((x) => x.items);
export const estudianteNav = aplanar(estudianteGrupos);
export const empresaNav = aplanar(empresaGrupos);
export const adminNav = aplanar(adminGrupos);
export const navByVariant: Record<SidebarVariant, NavItem[]> = {
  estudiante: estudianteNav,
  empresa: empresaNav,
  admin: adminNav,
};

export function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(item.href + "/");
}
