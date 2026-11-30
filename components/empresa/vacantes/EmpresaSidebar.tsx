'use client';

import {
  BriefcaseBusiness,
  FileText,
  LayoutGrid,
  Star,
  Users,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import talentedLogo from '@/components/auth/assets/talented-logo.svg';
import { EMPRESA_PROFILE } from './mockVacantes';

const NAV_ITEMS = [
  { href: '/empresa/resumen', label: 'Resumen', Icon: LayoutGrid },
  { href: '/empresa/vacantes', label: 'Vacantes', Icon: BriefcaseBusiness },
  { href: '/empresa/candidatos', label: 'Candidatos', Icon: Users },
  { href: '/empresa/resenas', label: 'Reseñas', Icon: Star },
  { href: '/empresa/perfil-empresa', label: 'Perfil de empresa', Icon: FileText },
] as const;

export function EmpresaSidebar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col overflow-y-auto border-r border-[#E4E3F1] bg-white px-3.5 py-5 text-[#12122B] lg:flex">
        <div className="mb-5 px-2">
          <Link
            href="/empresa/vacantes"
            className="flex w-fit items-center gap-2.5 rounded-xl text-[22px] font-bold tracking-tight [font-family:var(--font-talented-grotesk),Arial,sans-serif] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
          >
            <Image src={talentedLogo} alt="" width={36} height={36} />
            Talented
          </Link>
          <span className="mt-2 inline-flex rounded-full bg-[#EEEDFC] px-3 py-0.5 text-xs font-bold text-[#3730A3]">
            Empresa
          </span>
        </div>

        <nav aria-label="Navegación de empresa" className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3] ${
                  active
                    ? 'bg-[#EEEDFC] font-bold text-[#3730A3]'
                    : 'text-[#12122B] hover:bg-[#F7F6FC]'
                }`}
              >
                <Icon
                  aria-hidden="true"
                  size={20}
                  className={active ? 'shrink-0' : 'shrink-0 text-[#4A4A68]'}
                />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-5">
          <div className="flex items-center gap-2.5 rounded-[14px] border border-[#E4E3F1] p-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#EEEDFC] text-[13px] font-bold text-[#3730A3]">
              {EMPRESA_PROFILE.iniciales}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[14px] leading-[18px] font-bold">
                {EMPRESA_PROFILE.nombre}
              </p>
              <p className="truncate text-[13px] leading-[18px] text-[#4A4A68]">
                {EMPRESA_PROFILE.estado}
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="mt-1.5 inline-flex min-h-[30px] items-center rounded-md px-3 text-[13px] font-bold text-[#3730A3] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
          >
            Cerrar sesión
          </Link>
        </div>
      </aside>

      <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#E4E3F1] bg-white px-4 py-3 lg:hidden">
        <Link
          href="/empresa/vacantes"
          className="flex items-center gap-2 text-lg font-bold tracking-tight [font-family:var(--font-talented-grotesk),Arial,sans-serif]"
        >
          <Image src={talentedLogo} alt="" width={28} height={28} />
          Talented
          <span className="rounded-full bg-[#EEEDFC] px-2.5 py-0.5 text-[11px] font-bold text-[#3730A3]">
            Empresa
          </span>
        </Link>
        <nav aria-label="Navegación móvil de empresa" className="flex items-center gap-1 overflow-x-auto">
          {NAV_ITEMS.map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                  active
                    ? 'bg-[#EEEDFC] text-[#3730A3]'
                    : 'text-[#4A4A68] hover:bg-[#F7F6FC]'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
