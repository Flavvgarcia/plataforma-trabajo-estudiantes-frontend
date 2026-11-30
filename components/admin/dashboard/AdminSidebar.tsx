"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  ShieldAlert,
  Sparkles,
  ScrollText,
  LogOut,
  X,
} from "lucide-react";
import talentedLogo from "@/components/auth/assets/talented-logo.svg";

const adminNavItems = [
  { href: "/admin/dashboard", label: "Resumen", icon: LayoutDashboard },
  { href: "/admin/detalle-vacante", label: "Vacantes", icon: BriefcaseBusiness },
  { href: "/admin/usuarios", label: "Usuarios", icon: Users },
  { href: "/admin/moderacion", label: "Moderación", icon: ShieldAlert },
  { href: "/admin/cursos", label: "Cursos con IA", icon: Sparkles },
  { href: "/admin/auditoria", label: "Auditoría", icon: ScrollText },
];

interface AdminSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function AdminSidebar({
  mobileOpen = false,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between pb-6">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-2.5 text-[22px] font-bold tracking-tight text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]"
          >
            <Image src={talentedLogo} alt="Talented" width={34} height={34} />
            Talented
          </Link>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1 text-[#4A4A68] hover:bg-[#EEEDFC] lg:hidden"
              aria-label="Cerrar menú"
            >
              <X size={22} />
            </button>
          )}
        </div>

        <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#8B8BA7]">
          Administración
        </div>

        <nav aria-label="Navegación del administrador" className="flex flex-col gap-1">
          {adminNavItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors ${
                  isActive
                    ? "bg-[#EEEDFC] font-semibold text-[#3730A3]"
                    : "text-[#4A4A68] hover:bg-[#F7F6FC] hover:text-[#12122B]"
                }`}
              >
                <Icon
                  size={19}
                  className={isActive ? "text-[#3730A3]" : "text-[#8B8BA7]"}
                />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#E4E3F1] pt-4">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="flex size-9 items-center justify-center rounded-full bg-[#EEEDFC] text-[13px] font-bold text-[#3730A3]">
            AD
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-bold text-[#12122B]">
              Administrador
            </p>
            <p className="truncate text-[12px] text-[#8B8BA7]">
              admin@talented.mx
            </p>
          </div>
        </div>

        <Link
          href="/login"
          className="mt-2 flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium text-[#4A4A68] hover:bg-[#F7F6FC] hover:text-[#12122B]"
        >
          <LogOut size={16} />
          Cerrar sesión
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[#E4E3F1] bg-white lg:block">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
