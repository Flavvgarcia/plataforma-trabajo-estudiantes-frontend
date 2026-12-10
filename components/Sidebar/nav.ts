import type { IconName } from "@/components/icons/Icon";

export type NavItem = {
  href: string;
  label: string;
  icon?: IconName;
  exact?: boolean;
};

export type SidebarVariant = "estudiante" | "empresa" | "admin";

export const estudianteNav: NavItem[] = [
  { href: "/vacantes", label: "Vacantes", icon: "vacantes" },
  { href: "/mis-cursos", label: "Mis cursos", icon: "mis_cursos" },
  { href: "/mis-insignias", label: "Mis insignias", icon: "mis_insignias" },
  { href: "/mis-cvs", label: "Mis CVs", icon: "mis_cvs" },
  { href: "/empresas", label: "Empresas", icon: "empresas" },
  { href: "/autoconocimiento", label: "Autoconocimiento", icon: "autoconocimiento" },
  { href: "/mi-perfil", label: "Mi perfil", icon: "mi_perfil" },
];

export const empresaNav: NavItem[] = [
  { href: "/empresa/inicio", label: "Inicio", icon: "resumen" },
  { href: "/empresa/resumen", label: "Resumen", icon: "resumen" },
  { href: "/empresa/vacantes", label: "Vacantes", icon: "vacantes" },
  { href: "/empresa/candidatos", label: "Candidatos", icon: "candidatos" },
  { href: "/empresa/resenas", label: "Reseñas", icon: "resenas" },
  { href: "/empresa/perfil-empresa", label: "Perfil de empresa", icon: "perfil_empresa" },
];

export const adminNav: NavItem[] = [
  { href: "/admin/inicio", label: "Inicio", icon: "resumen" },
  { href: "/admin/dashboard", label: "Dashboard", icon: "resumen" },
  { href: "/admin/usuarios", label: "Usuarios", icon: "candidatos" },
  { href: "/admin/empresas", label: "Empresas", icon: "empresas" },
  { href: "/admin/moderacion", label: "Moderación", icon: "moderacion" },
  { href: "/admin/cursos", label: "Cursos", icon: "mis_cursos" },
  { href: "/admin/detalle-vacante", label: "Revisión de vacantes", icon: "vacantes" },
  { href: "/admin/auditoria", label: "Auditoría", icon: "auditoria" },
];

export const navByVariant: Record<SidebarVariant, NavItem[]> = {
  estudiante: estudianteNav,
  empresa: empresaNav,
  admin: adminNav,
};