"use client";

import { Check, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import styles from "./insignia.module.css";
import { addProfileBadge, useProfileBadge } from "./badgeStorage";
import { updateInsigniaVisibility } from "./insigniasService";
import type { Insignia } from "./types";

interface InsigniaActionsProps {
  insignia: Insignia;
  syncedWithBackend?: boolean;
  onInsigniaUpdated?: (updated: Insignia) => void;
}

export function InsigniaActions({
  insignia,
  syncedWithBackend = false,
  onInsigniaUpdated,
}: InsigniaActionsProps) {
  const added = useProfileBadge(insignia.id);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [updatingVisibility, setUpdatingVisibility] = useState(false);
  const [localOverride, setLocalOverride] = useState<{
    id: string;
    visibilidad: "publica" | "privada";
  } | null>(null);

  const currentVisibility =
    localOverride && localOverride.id === insignia.id
      ? localOverride.visibilidad
      : insignia.visibilidad;
  const isPublic = currentVisibility === "publica";

  async function handleToggleVisibility() {
    if (updatingVisibility) return;
    const nextPublic = !isPublic;
    setSaveError(null);

    if (!syncedWithBackend) {
      setLocalOverride({
        id: insignia.id,
        visibilidad: nextPublic ? "publica" : "privada",
      });
      return;
    }

    setUpdatingVisibility(true);
    const result = await updateInsigniaVisibility(insignia.id, nextPublic);
    setUpdatingVisibility(false);

    if (!result.ok) {
      setSaveError(
        result.error ?? "No pudimos actualizar la visibilidad de la insignia.",
      );
      return;
    }

    if (result.insignia) {
      onInsigniaUpdated?.(result.insignia);
    }
  }

  async function handleAdd() {
    setSaveError(null);
    try {
      addProfileBadge(insignia.id);
    } catch {
      setSaveError("No pudimos guardar la insignia en este navegador.");
      return;
    }

    if (syncedWithBackend && !isPublic) {
      setUpdatingVisibility(true);
      const result = await updateInsigniaVisibility(insignia.id, true);
      setUpdatingVisibility(false);

      if (!result.ok) {
        setSaveError(
          result.error ??
            "Se guardó en este navegador, pero falló la sincronización con el servidor.",
        );
        return;
      }

      if (result.insignia) {
        onInsigniaUpdated?.(result.insignia);
      }
    }
  }

  return (
    <div className={styles.actions}>
      <p className={styles.notice}>
        <strong>Importante:</strong> esta insignia NO es una certificación
        acreditada. Indica que aprobaste un curso de {insignia.emisor} generado
        con IA.
      </p>

      <button
        type="button"
        role="switch"
        aria-checked={isPublic}
        disabled={updatingVisibility}
        onClick={handleToggleVisibility}
        className={styles.visibility}
      >
        <p>
          <strong>
            {isPublic ? "Visible para empresas" : "Solo visible para ti"}
          </strong>
          <span>{isPublic ? "Público" : "Privado"}</span>
        </p>
        <span aria-hidden="true" className={styles.visibilityIcon}>
          {isPublic ? (
            <Check size={16} strokeWidth={3} />
          ) : (
            <LockKeyhole size={14} />
          )}
        </span>
      </button>

      {added || (syncedWithBackend && isPublic) ? (
        <Link href="/mi-perfil#insignias" className={styles.primary}>
          <Check size={18} aria-hidden="true" />
          Añadida a mi perfil
        </Link>
      ) : (
        <button
          type="button"
          onClick={handleAdd}
          disabled={updatingVisibility}
          className={styles.primary}
        >
          Añadir a mi perfil
        </button>
      )}

      <p className={styles.status} role="status">
        {added || (syncedWithBackend && isPublic)
          ? "La insignia está guardada en tu perfil."
          : null}
      </p>
      {saveError ? (
        <p className={styles.error} role="alert">
          {saveError}
        </p>
      ) : null}

      <Link
        href={`/vacantes/${insignia.vacanteId}`}
        className={styles.secondary}
      >
        Volver a la vacante
      </Link>
    </div>
  );
}
