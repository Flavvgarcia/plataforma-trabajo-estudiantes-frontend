import type { ReactNode } from "react";
import s from "./ui.module.css";

type Props = { children?: ReactNode; onReport?: () => void };

/** Aviso obligatorio para todo contenido generado por IA. */
export function AiNotice({ children = "Este contenido puede contener errores.", onReport }: Props) {
  return (
    <div className={s.ai} role="note">
      <b>Generado por IA.</b> {children}{" "}
      {onReport && (
        <button type="button" className={s.link} onClick={onReport}>
          Reportar error
        </button>
      )}
    </div>
  );
}
