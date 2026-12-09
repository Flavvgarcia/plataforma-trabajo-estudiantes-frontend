"use client";

import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  BriefcaseBusiness,
  Home,
  Compass,
  File,
  Newspaper,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import talentedLogo from "@/components/auth/assets/talented-logo.svg";
import {
  clearStoredSession,
  fetchCurrentAccount,
  fetchIdentity,
  getStoredAccessToken,
  getStoredSession,
} from "@/components/auth/authService";
import { INITIAL_PROFILE } from "@/components/mi-perfil/types";

const navigation = [
  { href: "/inicio", label: "Inicio", Icon: Home },
  { href: "/vacantes", label: "Vacantes", Icon: BriefcaseBusiness },
  { href: "/mis-cursos", label: "Mis cursos", Icon: BookOpen },
  { href: "/mis-insignias", label: "Mis insignias", Icon: Award },
  { href: "/mis-cvs", label: "Mis CVs", Icon: File },
  { href: "/empresas", label: "Empresas", Icon: Newspaper },
  { href: "/autoconocimiento", label: "Autoconocimiento", Icon: Compass },
  { href: "/mi-perfil", label: "Mi perfil", Icon: UserRound },
] as const;

type SidebarProfile = Pick<
  typeof INITIAL_PROFILE,
  "initials" | "fullName" | "role"
>;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.trim().slice(0, 2).toUpperCase() || "ES";
}

export function StudentSidebar({ profile }: { profile?: SidebarProfile }) {
  const pathname = usePathname();
  const [sessionProfile, setSessionProfile] =
    useState<SidebarProfile>(INITIAL_PROFILE);

  useEffect(() => {
    if (profile) return;

    let active = true;

    const stored = getStoredSession();
    if (stored?.cuenta) {
      const displayName =
        stored.cuenta.nombre?.trim() ||
        stored.cuenta.correo.split("@")[0] ||
        "Estudiante";

      setSessionProfile({
        initials: getInitials(displayName),
        fullName: displayName,
        role: stored.cuenta.correo?.trim() || "Estudiante",
      });
    }

    const token = stored?.accessToken || getStoredAccessToken();
    if (!token) return;

    async function syncProfile(accessToken: string) {
      try {
        const account = await fetchCurrentAccount(accessToken);
        if (!active) return;

        const displayName =
          account.nombre?.trim() ||
          account.correo.split("@")[0] ||
          "Estudiante";

        setSessionProfile({
          initials: getInitials(displayName),
          fullName: displayName,
          role: account.correo?.trim() || "Estudiante",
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

          setSessionProfile({
            initials: getInitials(displayName),
            fullName: displayName,
            role: rawEmail.trim() || "Estudiante",
          });
        } catch {
          // Mantener datos guardados en localStorage si falla la consulta
        }
      }
    }

    syncProfile(token);

    return () => {
      active = false;
    };
  }, [profile]);

  const activeProfile = profile ?? sessionProfile;

  return (
    <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col overflow-y-auto border-r border-[#E4E3F1] bg-white px-3.5 py-5 text-[#12122B] [font-family:var(--font-talented-inter),Arial,sans-serif] lg:flex">
      <Link
        href="/inicio"
        className="mb-5 flex w-fit items-center gap-2.5 rounded-xl px-2 text-[22px] font-bold tracking-tight [font-family:var(--font-talented-grotesk),Arial,sans-serif] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
      >
        <Image src={talentedLogo} alt="" width={36} height={36} />
        Talented
      </Link>

      <nav aria-label="Navegación principal" className="flex flex-col gap-1">
        {navigation.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3] ${
                active
                  ? "bg-[#EEEDFC] font-bold text-[#3730A3]"
                  : "text-[#12122B] hover:bg-[#F7F6FC]"
              }`}
            >
              <Icon
                aria-hidden="true"
                size={20}
                className={active ? "shrink-0" : "shrink-0 text-[#4A4A68]"}
              />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-5">
        <div className="flex items-center gap-2.5 rounded-[14px] border border-[#E4E3F1] p-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#EEEDFC] text-[13px] font-bold text-[#3730A3]">
            {activeProfile.initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14px] leading-[18px] font-bold">
              {activeProfile.fullName}
            </p>
            <p className="truncate text-[13px] leading-[18px] text-[#4A4A68]">
              {activeProfile.role}
            </p>
          </div>
        </div>
        <Link
          href="/login"
          onClick={() => clearStoredSession()}
          className="mt-1.5 inline-flex min-h-[30px] items-center rounded-md px-3 text-[13px] font-bold text-[#3730A3] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Cerrar sesión
        </Link>
      </div>
    </aside>
  );
}