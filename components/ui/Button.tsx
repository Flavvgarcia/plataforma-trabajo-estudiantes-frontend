import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import s from "./ui.module.css";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
  /** lg = 48 px (por defecto) · md = 44 px (móvil) · sm = 36 px (tablas) */
  size?: "lg" | "md" | "sm";
  fullWidth?: boolean;
};

export function Button({ variant = "secondary", size = "lg", fullWidth, className, type = "button", ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(s.btn, variant === "primary" && s.primary, variant === "danger" && s.danger, size === "md" && s.md, size === "sm" && s.sm, fullWidth && s.full, className)}
      {...rest}
    />
  );
}
