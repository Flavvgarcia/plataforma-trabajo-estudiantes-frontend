"use client";

import { Suspense, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cerrarSesion } from "@/components/auth/authService";
import type { RolBackend } from "@/lib/api/sesion";
import { useGuardiaDeRol } from "@/lib/api/useSesion";
import { MenuMovil, Sidebar, type SidebarVariant } from "./Sidebar";
import s from "./AppShell.module.css";



type SidebarUser = {
  name: string;
  role: string;
  initials?: string;
};

type Props = {
  variant?: SidebarVariant;
  user?: SidebarUser;
  children: ReactNode;
};

const HOME_BY_VARIANT: Record<SidebarVariant, string> = {
  estudiante: "/inicio",
  empresa: "/empresa/inicio",
  admin: "/admin/inicio",
};

const ROL_POR_VARIANTE: Record<SidebarVariant, RolBackend> = {
  estudiante: "estudiante",
  empresa: "reclutador",
  admin: "administrador",
};

const ROLE_LABEL_BY_VARIANT: Record<SidebarVariant, string> = {
  estudiante: "Estudiante",
  empresa: "Empresa",
  admin: "Admin",
};

const ROLE_CLASS_BY_VARIANT: Record<SidebarVariant, string> = {
  estudiante: s.role_estudiante,
  empresa: s.role_empresa,
  admin: s.role_admin,
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.trim().slice(0, 2).toUpperCase() || "ES";
}

function formatSubtitle(rol?: string, correo?: string | null): string {
  if (correo && correo.trim()) return correo.trim();
  if (rol === "estudiante") return "Estudiante";
  if (rol === "reclutador") return "Empresa";
  if (rol === "administrador") return "Administrador";
  return "Estudiante";
}

/**
 * Menú lateral en escritorio (≥ 900 px); en móvil, el mismo menú detrás del botón de menú.
 * Va dentro de Suspense porque lee la ruta y la sesión, que solo existen en el navegador.
 */
export function AppShell(props: Props) {
  return (
    <Suspense fallback={null}>
      <AppShellInterno {...props} />
    </Suspense>
  );
}

function AppShellInterno({ variant = "estudiante", user, children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const { estado, cuenta } = useGuardiaDeRol(ROL_POR_VARIANTE[variant]);

  const nombreCuenta =
    cuenta?.nombre?.trim() || cuenta?.correo.split("@")[0] || ROLE_LABEL_BY_VARIANT[variant];
  const resolvedUser: SidebarUser | undefined = user
    ? { ...user, initials: user.initials ?? getInitials(user.name) }
    : cuenta
      ? {
          name: nombreCuenta,
          role: formatSubtitle(cuenta.rol, cuenta.correo),
          initials: getInitials(nombreCuenta),
        }
      : undefined;

  const homeRoute = HOME_BY_VARIANT[variant] ?? "/inicio";
  const showBackButton = Boolean(pathname && pathname !== homeRoute);
  const roleLabel = ROLE_LABEL_BY_VARIANT[variant] ?? "Estudiante";
  const roleClass = ROLE_CLASS_BY_VARIANT[variant] ?? s.role_estudiante;

  function handleGoBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push(homeRoute);
  }

  async function handleLogout() {
    await cerrarSesion();
    router.replace("/login");
  }

  if (estado !== "permitido") {
    // Mientras se confirma la sesión no se muestra nada de la sección.
    return <div className={s.shell} aria-busy="true" />;
  }

  return (
    <div
      className={s.shell}
      style={{ fontFamily: "var(--font-body), Arial, Helvetica, sans-serif" }}
    >
      <MenuMovil
        variant={variant}
        user={resolvedUser}
        onLogout={handleLogout}
        etiquetaRol={
          <span className={`${s.rolePill} ${roleClass}`}>
            <span aria-hidden="true" className={s.roleDot} />
            <span>{roleLabel}</span>
          </span>
        }
      />
      <Sidebar variant={variant} user={resolvedUser} onLogout={handleLogout} />
      <main className={s.main}>
        <div className={`${s.topbar} ${showBackButton ? "" : s.topbarVacia}`}>
          {showBackButton ? (
            <button
              type="button"
              onClick={handleGoBack}
              className={s.backBtn}
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              <span>Regresar</span>
            </button>
          ) : (
            <span />
          )}
          <span className={`${s.rolePill} ${s.rolEscritorio} ${roleClass}`}>
            <span aria-hidden="true" className={s.roleDot} />
            <span>{roleLabel}</span>
          </span>
        </div>
        <div key={pathname} className={s.stage}>
          {children}
        </div>
      </main>
    </div>
  );
}