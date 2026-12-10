"use client";

import { Check, LockKeyhole } from "lucide-react";
import Link from "next/link";
import styles from "./insignia.module.css";

interface InsigniaActionsProps {
  isPublic: boolean;
  saving: boolean;
  saveError: string | null;
  onVisibilityChange: (isPublic: boolean) => void;
}

export function InsigniaActions({
  isPublic,
  saving,
  saveError,
  onVisibilityChange,
}: InsigniaActionsProps) {
  return (
    <div className={styles.actions}>
      <p className={styles.notice}>
        <strong>Importante:</strong> Esta insignia indica que aprobaste un curso
        de Talented generado con IA y no equivale a una certificación acreditada.
      </p>

      <div className={styles.visibility} aria-live="polite">
        <div>
          <strong>{isPublic ? "Insignia pública" : "Insignia privada"}</strong>
          <p>
            {isPublic
              ? "Cualquiera con el código puede verificarla en la página /verificar de Talented."
              : "La verificación pública está desactivada."}
          </p>
        </div>
        <span aria-hidden="true" className={styles.visibilityIcon}>
          {isPublic ? <Check size={16} strokeWidth={3} /> : <LockKeyhole size={14} />}
        </span>
      </div>

      <button
        type="button"
        className={styles.primary}
        disabled={saving}
        onClick={() => onVisibilityChange(!isPublic)}
      >
        {saving ? "Guardando…" : isPublic ? "Hacer privada" : "Hacer pública"}
      </button>

      {saveError ? (
        <p className={styles.error} role="alert">
          {saveError}
        </p>
      ) : null}

      <Link href="/mi-perfil#insignias" className={styles.secondary}>
        Ver en mi perfil
      </Link>
    </div>
  );
}
