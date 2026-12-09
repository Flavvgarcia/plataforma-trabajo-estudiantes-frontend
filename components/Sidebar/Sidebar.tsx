"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icons/Icon";
import { Logo } from "@/components/Logo";
import { cx } from "@/lib/cx";
import { navByVariant, type NavItem, type SidebarVariant } from "./nav";
import s from "./Sidebar.module.css";

type SidebarProps = {
  variant: SidebarVariant;
  /** Para cambiar los enlaces por defecto */
  items?: NavItem[];
  user?: { name: string; role: string; initials?: string };
  onLogout?: () => void;
};

const HOME_BY_VARIANT: Record<SidebarVariant, string> = {
  estudiante: "/inicio",
  empresa: "/empresa/inicio",
  admin: "/admin/inicio",
};

function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(item.href + "/");
}

export function Sidebar({ variant, items, user, onLogout }: SidebarProps) {
  const pathname = usePathname();
  const nav = items ?? navByVariant[variant];
  const homeHref = HOME_BY_VARIANT[variant] ?? "/inicio";
  const initials =
    user?.initials ??
    user?.name.split(" ").slice(0, 2).map((p) => p[0]).join("").toUpperCase();

  return (
    <aside className={s.aside} aria-label="Menú principal">
      <div className={s.brand}>
        <Link
          href={homeHref}
          className={s.brandLink}
          aria-label="Ir al inicio de Talented"
          title="Ir al inicio"
        >
          <Logo size={36} />
        </Link>
      </div>
      {variant === "empresa" && <span className={s.tag}>Empresa</span>}
      {variant === "admin" && <span className={s.section}>ADMINISTRACIÓN</span>}

      <nav aria-label={variant === "admin" ? "Administración" : "Secciones"}>
        <ul className={s.list}>
          {nav.map((item) => {
            const active = isActive(pathname, item);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cx(s.item, active && s.active)}
                  aria-current={active ? "page" : undefined}
                >
                  {item.icon && <Icon name={item.icon} size={22} />}
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {user && (
        <div className={s.footer}>
          <div className={s.user}>
            <span className={s.avatar} aria-hidden="true">{initials}</span>
            <div>
              <p className={s.userName}>{user.name}</p>
              <p className={s.userRole}>{user.role}</p>
            </div>
          </div>
          {onLogout && (
            <button type="button" className={s.logout} onClick={onLogout}>
              Cerrar sesión
            </button>
          )}
        </div>
      )}
    </aside>
  );
}