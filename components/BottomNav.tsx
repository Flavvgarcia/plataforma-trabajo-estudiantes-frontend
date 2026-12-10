"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { barraMovil, gruposPorVariante, isActive, type SidebarVariant } from "@/components/Sidebar/nav";
import { cx } from "@/lib/cx";
import s from "./BottomNav.module.css";

type Props = {
  variant: SidebarVariant;
  user?: { name: string; role: string; initials?: string };
  onLogout?: () => void;
};

/**
 * Barra inferior en móvil (se oculta desde 900 px): cuatro secciones fijas y «Más»,
 * que abre una hoja con el resto del menú y el cierre de sesión.
 */
export function BottomNav({ variant, user, onLogout }: Props) {
  const pathname = usePathname();
  const grupos = gruposPorVariante[variant];
  const todos = grupos.flatMap((g) => g.items);
  const fijos = barraMovil[variant]
    .map((href) => todos.find((i) => i.href === href))
    .filter((i): i is NonNullable<typeof i> => Boolean(i));
  const resto = grupos
    .map((g) => ({ ...g, items: g.items.filter((i) => !barraMovil[variant].includes(i.href)) }))
    .filter((g) => g.items.length > 0);
  const masActivo = resto.some((g) => g.items.some((i) => isActive(pathname, i)));

  const [abierto, setAbierto] = useState(false);
  const hoja = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = hoja.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <>
      <nav className={s.nav} aria-label="Principal">
        {fijos.map((i) => {
          const active = isActive(pathname, i);
          return (
            <Link key={i.href} href={i.href} className={cx(s.link, active && s.active)} aria-current={active ? "page" : undefined}>
              {i.icon && <Icon name={i.icon} size={22} />}
              <span>{i.corto ?? i.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          className={cx(s.link, masActivo && s.active)}
          aria-haspopup="dialog"
          aria-expanded={abierto}
          onClick={() => setAbierto(true)}
        >
          <Icon name="menu" size={22} />
          <span>Más</span>
        </button>
      </nav>

      <dialog
        ref={hoja}
        className={s.hoja}
        aria-label="Más secciones"
        onCancel={(e) => {
          e.preventDefault();
          setAbierto(false);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setAbierto(false);
        }}
      >
        {abierto ? (
          <div className={s.hojaCuerpo}>
            <div className={s.hojaCabecera}>
              {user ? (
                <div className={s.usuario}>
                  <span className={s.avatar} aria-hidden="true">
                    {user.initials ?? user.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span>
                    <span className={s.usuarioNombre}>{user.name}</span>
                    <span className={s.usuarioRol}>{user.role}</span>
                  </span>
                </div>
              ) : (
                <span />
              )}
              <button type="button" className={s.cerrar} onClick={() => setAbierto(false)} aria-label="Cerrar menú">
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            {resto.map((g, gi) => (
              <div key={g.titulo ?? gi} className={s.grupo}>
                {g.titulo ? <p className={s.grupoTitulo}>{g.titulo}</p> : null}
                <ul className={s.lista}>
                  {g.items.map((i) => {
                    const active = isActive(pathname, i);
                    return (
                      <li key={i.href}>
                        <Link
                          href={i.href}
                          onClick={() => setAbierto(false)}
                          className={cx(s.opcion, active && s.opcionActiva)}
                          aria-current={active ? "page" : undefined}
                        >
                          {i.icon && <Icon name={i.icon} size={22} />}
                          {i.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {onLogout ? (
              <button
                type="button"
                className={s.salir}
                onClick={() => {
                  setAbierto(false);
                  onLogout();
                }}
              >
                Cerrar sesión
              </button>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </>
  );
}
