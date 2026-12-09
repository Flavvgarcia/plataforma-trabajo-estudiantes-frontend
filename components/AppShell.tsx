"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Inter, Space_Grotesk } from "next/font/google";
import { usePathname, useRouter } from "next/navigation";
import {
  clearStoredSession,
  fetchCurrentAccount,
  fetchIdentity,
  getStoredAccessToken,
  getStoredSession,
} from "@/components/auth/authService";
import { BottomNav } from "./BottomNav";
import { Sidebar, type SidebarVariant } from "./Sidebar";
import s from "./AppShell.module.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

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

/** Menú lateral en escritorio (≥ 900 px) y barra inferior en móvil (solo estudiante). */
export function AppShell({ variant = "estudiante", user, children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [studentUser, setStudentUser] = useState<SidebarUser | undefined>(
    undefined,
  );

  useEffect(() => {
    if (variant !== "estudiante") return;

    let active = true;

    const stored = getStoredSession();
    if (stored?.cuenta) {
      const displayName =
        stored.cuenta.nombre?.trim() ||
        stored.cuenta.correo.split("@")[0] ||
        "Estudiante";

      setStudentUser({
        name: displayName,
        role: formatSubtitle(stored.cuenta.rol, stored.cuenta.correo),
        initials: getInitials(displayName),
      });
    }

    const token = stored?.accessToken || getStoredAccessToken();
    if (!token) return;

    async function syncAccount(accessToken: string) {
      try {
        const account = await fetchCurrentAccount(accessToken);
        if (!active) return;

        const displayName =
          account.nombre?.trim() ||
          account.correo.split("@")[0] ||
          "Estudiante";

        setStudentUser({
          name: displayName,
          role: formatSubtitle(account.rol, account.correo),
          initials: getInitials(displayName),
        });
      } catch {
        try {
          const identity = await fetchIdentity(accessToken);
          if (!active) return;

          const rawName =
            identity.cuenta?.nombre ?? identity.token.nombre ?? "";
          const rawEmail =
            identity.cuenta?.correo ?? identity.token.correo ?? "";
          const displayName =
            rawName.trim() ||
            (rawEmail ? rawEmail.split("@")[0] : "") ||
            "Estudiante";

          setStudentUser({
            name: displayName,
            role: formatSubtitle(identity.cuenta?.rol, rawEmail),
            initials: getInitials(displayName),
          });
        } catch {
          // Conservar datos de localStorage si falla la red
        }
      }
    }

    syncAccount(token);

    return () => {
      active = false;
    };
  }, [variant]);

  const fallbackUser = user
    ? { ...user, initials: user.initials ?? getInitials(user.name) }
    : undefined;

  const resolvedUser =
    variant === "estudiante" ? (studentUser ?? fallbackUser) : fallbackUser;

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

  function handleLogout() {
    clearStoredSession();
    router.push("/login");
  }

  return (
    <div
      className={`${spaceGrotesk.variable} ${inter.variable} ${s.shell}`}
      style={{ fontFamily: "var(--font-body), Arial, Helvetica, sans-serif" }}
    >
      <Sidebar variant={variant} user={resolvedUser} onLogout={handleLogout} />
      <main className={s.main}>
        <div className={s.topbar}>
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
          <span className={`${s.rolePill} ${roleClass}`}>
            <span aria-hidden="true" className={s.roleDot} />
            <span>{roleLabel}</span>
          </span>
        </div>
        <div key={pathname} className={s.stage}>
          {children}
        </div>
      </main>
      {variant === "estudiante" && <BottomNav />}
    </div>
  );
}