import type { SVGProps } from "react";

/** Iconos de 24x24, trazo de 2 px. El color se hereda con `currentColor`. */
export const iconPaths = {
  inicio: "M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6",
  menu: "M4 6h16M4 12h16M4 18h16",
  vacantes: "M3 7h18v13H3zM9 7V5h6v2",
  postulaciones: "M22 2L11 13M22 2l-7 20-4-9-9-4z",
  mis_cursos: "M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z",
  mis_insignias: "M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8 14l-2 7 6-3 6 3-2-7",
  mis_cvs: "M6 3h8l4 4v14H6zM14 3v4h4",
  empresas: "M5 3h14v18H5zM9 8h2M13 8h2M9 12h2M13 12h2",
  autoconocimiento: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15 9l-2 6-4 0 2-6z",
  mi_perfil: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4 4-6 8-6s8 2 8 6",
  resumen: "M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z",
  candidatos: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 5a3 3 0 0 1 0 6M22 21c0-3-2-5-4-5.5",
  resenas: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  perfil_empresa: "M5 3h14v18H5zM9 8h2M13 8h2M9 12h2M13 12h2",
  moderacion: "M12 3l7 4v5c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V7l7-4zM12 8v4M12 16h.01",
  auditoria: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 3h6v4H9zM9 12h6M9 16h4",
} as const;

export type IconName = keyof typeof iconPaths;

type IconProps = Omit<SVGProps<SVGSVGElement>, "name"> & {
  name: IconName;
  size?: number;
  title?: string;
};

export function Icon({ name, size = 22, title, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      {...rest}
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}