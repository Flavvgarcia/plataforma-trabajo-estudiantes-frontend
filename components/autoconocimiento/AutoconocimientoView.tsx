"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button, Card, ProgressBar } from "@/components/ui";
import s from "./autoconocimiento.module.css";

type BigFiveTrait = {
  id: string;
  label: string;
  score: number;
};

type ShareTarget = {
  id: string;
  company: string;
  shared: boolean;
};

// shortcut: datos locales de ejemplo, conectar con API de autoconocimiento cuando exista el endpoint
const BIG_FIVE_TRAITS: BigFiveTrait[] = [
  { id: "apertura", label: "Apertura", score: 78 },
  { id: "responsabilidad", label: "Responsabilidad", score: 84 },
  { id: "extraversion", label: "Extraversión", score: 52 },
  { id: "amabilidad", label: "Amabilidad", score: 71 },
  { id: "estabilidad", label: "Estabilidad emocional", score: 60 },
];

const INITIAL_SHARES: ShareTarget[] = [
  { id: "nova-software", company: "Nova Software", shared: false },
  { id: "datacorp-mx", company: "Datacorp MX", shared: true },
];

export function AutoconocimientoView() {
  const [shares, setShares] = useState<ShareTarget[]>(INITIAL_SHARES);
  const [isMinor, setIsMinor] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [tutorEmail, setTutorEmail] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogTitleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      if (dialog.returnValue === "confirm") {
        setConsentAccepted(true);
      }
      dialog.returnValue = "";
    };

    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, []);

  const toggleShare = (id: string) => {
    setShares((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, shared: !item.shared } : item
      )
    );
  };

  const handleStart = () => {
    if (isMinor) {
      dialogRef.current?.showModal();
      return;
    }
    setConsentAccepted(true);
  };

  return (
    <div className={s.page}>
      <header className={s.header}>
        <Link
          href="/vacantes"
          className={s.backLink}
          aria-label="Volver a vacantes"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <h1 className={s.title}>
          Autoconocimiento <span className={s.optional}>(opcional)</span>
        </h1>
      </header>

      <div className={s.grid}>
        <div className={s.col}>
          <div className={s.privacyBanner} role="note">
            <strong>Tus resultados son privados.</strong> Tú decides con quién
            compartirlos.
          </div>

          <Card className={s.sectionCard}>
            <h2 className={s.cardTitle}>Big Five</h2>
            <div className={s.traits}>
              {BIG_FIVE_TRAITS.map((trait) => (
                <div key={trait.id} className={s.traitItem}>
                  <div className={s.traitRow}>
                    <span>{trait.label}</span>
                    <span className={s.traitScore}>{trait.score} %</span>
                  </div>
                  <ProgressBar
                    value={trait.score}
                    label={`${trait.label}: ${trait.score} por ciento`}
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card className={s.sectionCard}>
            <h2 className={s.cardTitle}>Recomendaciones</h2>
            <p className={s.bodyText}>
              Busca roles con proyectos variados. Practica presentar tus ideas
              en voz alta.
            </p>
          </Card>
        </div>

        <div className={s.col}>
          <Card className={s.sectionCard}>
            <h2 className={s.cardTitle}>Compartir con vacantes</h2>
            <ul className={s.shareList}>
              {shares.map((item) => (
                <li key={item.id} className={s.shareItem}>
                  <div className={s.shareInfo}>
                    <span className={s.companyName}>{item.company}</span>
                    {item.shared && (
                      <span className={s.sharedStatus}>Compartido</span>
                    )}
                  </div>
                  <Button
                    variant={item.shared ? "danger" : "secondary"}
                    size="md"
                    onClick={() => toggleShare(item.id)}
                    aria-pressed={item.shared}
                  >
                    {item.shared ? "Revocar acceso" : "Compartir"}
                  </Button>
                </li>
              ))}
            </ul>
          </Card>

          <p className={s.disclaimer}>
            Herramienta de orientación. No es diagnóstico médico ni prueba
            psicométrica validada.
          </p>

          <section className={s.consentCard} aria-label="Consentimiento">
            <h2 className={s.cardTitle}>Consentimiento</h2>

            <label className={s.checkRow}>
              <input
                type="checkbox"
                className={s.checkbox}
                checked={isMinor}
                onChange={(e) => {
                  setIsMinor(e.target.checked);
                  setConsentAccepted(false);
                }}
              />
              <span>Soy menor de 18 años</span>
            </label>

            <p className={s.bodyText}>
              Si eres menor, necesitamos el consentimiento de tu madre, padre o
              tutor.
            </p>

            {consentAccepted ? (
              <div className={s.consentOk} role="status">
                {isMinor && tutorEmail
                  ? `Consentimiento enviado a ${tutorEmail}.`
                  : "Consentimiento registrado. Ya puedes comenzar o actualizar tu evaluación."}
              </div>
            ) : (
              <Button variant="primary" fullWidth onClick={handleStart}>
                Aceptar y comenzar
              </Button>
            )}
          </section>
        </div>
      </div>

      <dialog ref={dialogRef} className={s.dialog} aria-labelledby={dialogTitleId}>
        <form method="dialog" className={s.dialogForm}>
          <h1 id={dialogTitleId} className={s.dialogTitle}>
            Consentimiento de madre, padre o tutor
          </h1>
          <p className={s.bodyText}>
            Ingresa el correo de tu madre, padre o tutor para enviar la
            solicitud de autorización antes de iniciar.
          </p>
          <label className={s.field}>
            Correo de madre, padre o tutor
            <input
              type="email"
              required
              autoFocus
              className={s.input}
              placeholder="tutor@correo.com"
              value={tutorEmail}
              onChange={(e) => setTutorEmail(e.target.value)}
            />
          </label>
          <div className={s.dialogActions}>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => dialogRef.current?.close("")}
            >
              Cancelar
            </Button>
            <Button type="submit" value="confirm" variant="primary" size="md">
              Enviar solicitud
            </Button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
