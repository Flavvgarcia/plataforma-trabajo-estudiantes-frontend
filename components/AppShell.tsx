import type { ReactNode } from "react";
import { Inter, Space_Grotesk } from "next/font/google";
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

type Props = {
  variant: SidebarVariant;
  user?: { name: string; role: string };
  children: ReactNode;
};

/** Menú lateral en escritorio (≥ 900 px) y barra inferior en móvil (solo estudiante). */
export function AppShell({ variant, user, children }: Props) {
  return (
    <div
      className={`${spaceGrotesk.variable} ${inter.variable} ${s.shell}`}
      style={{ fontFamily: "var(--font-body), Arial, Helvetica, sans-serif" }}
    >
      <Sidebar variant={variant} user={user} />
      <main className={s.main}>{children}</main>
      {variant === "estudiante" && <BottomNav />}
    </div>
  );
}