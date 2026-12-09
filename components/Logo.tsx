import { useId } from "react";

type LogoProps = {
  /** "icono" = solo el cuadro; "horizontal" = icono + palabra Talented */
  variant?: "icono" | "horizontal";
  /** "blanco" para fondos oscuros o con color */
  tone?: "color" | "blanco";
  /** Tamaño del icono en px (el texto mide size * 0.61) */
  size?: number;
  className?: string;
};

export function Logo({ variant = "horizontal", tone = "color", size = 36, className }: LogoProps) {
  const id = useId().replace(/:/g, "");
  const icon = (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Logo de Talented" style={{ flex: "none" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4F46E5" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#${id})`} />
      <path d="M17 31h30M32 31v20" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M47 7l2.4 5.6L55 15l-5.6 2.4L47 23l-2.4-5.6L39 15l5.6-2.4z" fill="#FFB020" />
    </svg>
  );
  if (variant === "icono") return <span className={className}>{icon}</span>;
  return (
    <span className={className} style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.28) }}>
      {icon}
      <span
        style={{
          fontFamily: "var(--font-display), system-ui, sans-serif",
          fontWeight: 700,
          fontSize: Math.round(size * 0.61),
          letterSpacing: "-0.02em",
          color: tone === "blanco" ? "#FFFFFF" : "var(--color-tinta)",
        }}
      >
        Talented
      </span>
    </span>
  );
}
