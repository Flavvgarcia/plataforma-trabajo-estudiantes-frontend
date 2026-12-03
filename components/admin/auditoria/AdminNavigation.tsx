"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import talentedLogo from "@/components/auth/assets/talented-logo.svg";

const sections = [
  { href: "/admin/dashboard", label: "Resumen" },
  { href: "/admin/detalle-vacante", label: "Vacantes" },
  { href: "/admin/usuarios", label: "Usuarios" },
  { href: "/admin/moderacion", label: "Moderación" },
  { href: "/admin/cursos", label: "Cursos con IA" },
  { href: "/admin/auditoria", label: "Auditoría" },
] as const;

export function AdminNavigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const MenuIcon = menuOpen ? X : Menu;

  return (
    <aside className="w-full shrink-0 border-b border-[#E4E3F1] bg-white px-3.5 py-3 text-[#12122B] lg:sticky lg:top-0 lg:h-dvh lg:w-[264px] lg:overflow-y-auto lg:border-r lg:border-b-0 lg:py-5">
      <div className="flex items-center justify-between gap-3 px-2">
        <Link
          href="/admin/dashboard"
          className="flex items-center gap-2.5 rounded-md text-[22px] leading-7 font-bold [font-family:var(--font-talented-grotesk,var(--font-geist-sans)),Arial,sans-serif] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
        >
          <Image src={talentedLogo} alt="" width={36} height={36} />
          Talented
        </Link>
        <button
          type="button"
          aria-label={menuOpen ? "Cerrar menú de administración" : "Abrir menú de administración"}
          aria-expanded={menuOpen}
          aria-controls="audit-admin-nav"
          onClick={() => setMenuOpen(!menuOpen)}
          className="grid size-11 cursor-pointer place-items-center rounded-[10px] text-[#3730A3] hover:bg-[#F7F6FC] focus-visible:outline-2 focus-visible:outline-[#3730A3] lg:hidden"
        >
          <MenuIcon aria-hidden="true" size={22} />
        </button>
      </div>

      <nav
        id="audit-admin-nav"
        aria-label="Administración"
        className={`mt-4 lg:block ${menuOpen ? "block" : "hidden"}`}
      >
        <p className="mb-1 px-2 text-[13px] leading-[18px] font-bold text-[#4A4A68] uppercase">
          Administración
        </p>
        <ul className="flex flex-col gap-1">
          {sections.map(({ href, label }) => {
            const isCurrent = href === "/admin/auditoria";

            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-11 items-center rounded-[10px] px-3 text-[14px] leading-5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3730A3] ${isCurrent ? "bg-[#EEEDFC] font-bold" : "hover:bg-[#F7F6FC]"}`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
