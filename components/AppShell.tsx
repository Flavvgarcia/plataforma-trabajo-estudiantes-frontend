import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { Sidebar, type SidebarVariant } from "./Sidebar";
import s from "./AppShell.module.css";

type Props = {
  variant: SidebarVariant;
  user?: { name: string; role: string };
  children: ReactNode;
};

/** Menú lateral en escritorio (≥ 900 px) y barra inferior en móvil (solo estudiante). */
export function AppShell({ variant, user, children }: Props) {
  return (
    <div className={s.shell}>
      <Sidebar variant={variant} user={user} />
      <main className={s.main}>{children}</main>
      {variant === "estudiante" && <BottomNav />}
    </div>
  );
}
