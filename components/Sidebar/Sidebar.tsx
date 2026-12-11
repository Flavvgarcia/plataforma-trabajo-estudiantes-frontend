"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { Logo } from "@/components/Logo";
import { cx } from "@/lib/cx";
import { gruposPorVariante, isActive, type NavGrupo, type SidebarVariant } from "./nav";
import s from "./Sidebar.module.css";

type SidebarProps = {
  variant: SidebarVariant;
  /** Para cambiar los enlaces por defecto */
  grupos?: NavGrupo[];
  user?: { name: string; role: string; initials?: string };
  onLogout?: () => void;
};

type ContenidoProps = SidebarProps & {
  /** Se llama al elegir una opción (en móvil cierra el menú). */
  onNavegar?: () => void;
  cerrar?: React.ReactNode;
};

const HOME_BY_VARIANT: Record<SidebarVariant, string> = {
  estudiante: "/inicio",
  empresa: "/empresa/inicio",
  admin: "/admin/inicio",
};

/** Menú lateral fijo en escritorio (≥ 900 px). */
export function Sidebar(props: SidebarProps) {
  return (
    <aside className={s.aside} aria-label="Menú principal">
      <ContenidoMenu {...props} />
    </aside>
  );
}

/**
 * En móvil: barra superior con el botón de menú, que abre el mismo menú lateral
 * del escritorio como panel deslizable desde la izquierda.
 */
export function MenuMovil(props: SidebarProps & { etiquetaRol?: React.ReactNode }) {
  const { etiquetaRol, ...resto } = props;
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const homeHref = HOME_BY_VARIANT[props.variant] ?? "/inicio";

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <>
      <header className={s.barraMovil}>
        <button type="button" className={s.botonMenu} aria-label="Abrir menú" aria-haspopup="dialog" aria-expanded={abierto} onClick={() => setAbierto(true)}>
          <Menu size={22} aria-hidden="true" />
        </button>
        <Link href={homeHref} className={s.brandLink} aria-label="Ir al inicio de Talented">
          <Logo size={30} />
        </Link>
        <span className={s.barraRol}>{etiquetaRol}</span>
      </header>
      <dialog
        ref={ref}
        className={s.cajon}
        aria-label="Menú principal"
        onCancel={(e) => {
          e.preventDefault();
          setAbierto(false);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setAbierto(false);
        }}
      >
        {abierto ? (
          <div className={s.cajonCuerpo}>
            <ContenidoMenu
              {...resto}
              onNavegar={() => setAbierto(false)}
              onLogout={resto.onLogout ? () => { setAbierto(false); resto.onLogout?.(); } : undefined}
              cerrar={
                <button type="button" className={s.botonMenu} aria-label="Cerrar menú" onClick={() => setAbierto(false)}>
                  <X size={22} aria-hidden="true" />
                </button>
              }
            />
          </div>
        ) : null}
      </dialog>
    </>
  );
}

function ContenidoMenu({ variant, grupos, user, onLogout, onNavegar, cerrar }: ContenidoProps) {
  const pathname = usePathname();
  const nav = grupos ?? gruposPorVariante[variant];
  const homeHref = HOME_BY_VARIANT[variant] ?? "/inicio";
  const initials =
    user?.initials ??
    user?.name.split(" ").slice(0, 2).map((p) => p[0]).join("").toUpperCase();

  return (
    <>
      <div className={s.brand}>
        <Link
          href={homeHref}
          className={s.brandLink}
          aria-label="Ir al inicio de Talented"
          title="Ir al inicio"
          onClick={onNavegar}
        >
          <Logo size={36} />
        </Link>
        {cerrar}
      </div>
      {variant === "empresa" && <span className={s.tag}>Empresa</span>}

      <nav aria-label={variant === "admin" ? "Administración" : "Secciones"} className={s.nav}>
        {nav.map((grupo, gi) => (
          <div key={grupo.titulo ?? gi} className={s.grupo}>
            {grupo.titulo ? <p className={s.section}>{grupo.titulo}</p> : null}
            <ul className={s.list}>
              {grupo.items.map((item) => {
                const active = isActive(pathname, item);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cx(s.item, active && s.active)}
                      aria-current={active ? "page" : undefined}
                      onClick={onNavegar}
                    >
                      {item.icon && <Icon name={item.icon} size={22} />}
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {user && (
        <div className={s.footer}>
          <div className={s.user}>
            <span className={s.avatar} aria-hidden="true">{initials}</span>
            {user.name ? (
              <div>
                <p className={s.userName}>{user.name}</p>
                <p className={s.userRole}>{user.role}</p>
              </div>
            ) : (
              <div aria-hidden="true" className="flex flex-col gap-1.5">
                <span className="esqueleto block h-3.5 w-24 rounded-full" />
                <span className="esqueleto block h-3 w-32 rounded-full" />
              </div>
            )}
          </div>
          {onLogout && (
            <button type="button" className={s.logout} onClick={onLogout}>
              Cerrar sesión
            </button>
          )}
        </div>
      )}
    </>
  );
}