import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import s from "./ui.module.css";

type ChipProps = { tone?: "default" | "ok" | "gap" | "danger" | "accent"; children: ReactNode };

export function Chip({ tone = "default", children }: ChipProps) {
  return (
    <span className={cx(s.chip, tone === "ok" && s.chipOk, tone === "gap" && s.chipGap, tone === "danger" && s.chipDanger, tone === "accent" && s.chipAccent)}>
      {children}
    </span>
  );
}
