import type { HTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import s from "./ui.module.css";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  /** match = coincidencia (verde) · gap = lo que falta (ámbar) */
  variant?: "default" | "match" | "gap";
  compact?: boolean;
};

export function Card({ variant = "default", compact, className, ...rest }: CardProps) {
  return <div className={cx(s.card, variant === "match" && s.match, variant === "gap" && s.gap, compact && s.compact, className)} {...rest} />;
}
