"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/cx";
import s from "./BottomNav.module.css";

const items = [
  { href: "/vacantes", label: "Vacantes" },
  { href: "/cursos", label: "Cursos" },
  { href: "/insignias", label: "Insignias" },
  { href: "/perfil", label: "Perfil" },
];

/** Barra inferior del estudiante en móvil (se oculta desde 900 px). */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className={s.nav} aria-label="Principal">
      {items.map((i) => {
        const active = pathname === i.href || pathname.startsWith(i.href + "/");
        return (
          <Link key={i.href} href={i.href} className={cx(s.link, active && s.active)} aria-current={active ? "page" : undefined}>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
