"use client";

import { ArrowLeft, Award } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { insignia as fallbackInsignia } from "./data";
import { InsigniaActions } from "./InsigniaActions";
import { InsigniaEmblem } from "./InsigniaEmblem";
import { fetchMisInsignias } from "./insigniasService";
import styles from "./insignia.module.css";
import type { Insignia } from "./types";

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function MisInsigniasView() {
  const [items, setItems] = useState<Insignia[]>([fallbackInsignia]);
  const [selectedId, setSelectedId] = useState<string>(fallbackInsignia.id);
  const [syncedWithBackend, setSyncedWithBackend] = useState(false);

  useEffect(() => {
    let active = true;

    fetchMisInsignias().then((result) => {
      if (!active) return;
      setItems(result.items);
      setSyncedWithBackend(result.source === "api");
      if (result.items.length > 0) {
        setSelectedId(result.items[0].id);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const currentInsignia =
    items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  function handleInsigniaUpdated(updated: Insignia) {
    setItems((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
  }

  const vacancyHref = currentInsignia
    ? `/vacantes/${currentInsignia.vacanteId}`
    : "/vacantes";

  return (
    <div className={styles.shell}>
      <div className={styles.main}>
        <header className={styles.header}>
          <Link
            href={vacancyHref}
            className={styles.back}
            aria-label="Volver a la vacante"
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </Link>
          <h1>Insignia de dominio</h1>
        </header>

        {items.length > 1 ? (
          <div className={styles.selector} role="tablist" aria-label="Tus insignias">
            {items.map((item) => {
              const active = currentInsignia?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedId(item.id)}
                  className={`${styles.selectorItem} ${
                    active ? styles.selectorItemActive : ""
                  }`}
                >
                  {item.habilidad.nombre} ({item.resultado}%)
                </button>
              );
            })}
          </div>
        ) : null}

        {currentInsignia ? (
          <div className={styles.columns}>
            <section className={styles.card} aria-labelledby="insignia-title">
              <InsigniaEmblem
                siglas={currentInsignia.habilidad.siglas}
                resultado={currentInsignia.resultado}
              />
              <h2 id="insignia-title">{currentInsignia.titulo}</h2>
              <p className={styles.level}>
                Insignia de {currentInsignia.emisor} · Nivel{" "}
                {currentInsignia.nivel}
              </p>

              <dl className={styles.details}>
                <div>
                  <dt>Habilidad</dt>
                  <dd>{currentInsignia.habilidad.nombre}</dd>
                </div>
                <div>
                  <dt>Fecha de obtención</dt>
                  <dd>
                    <time dateTime={currentInsignia.fechaObtencion}>
                      {dateFormatter.format(
                        new Date(currentInsignia.fechaObtencion),
                      )}
                    </time>
                  </dd>
                </div>
                <div>
                  <dt>Resultado</dt>
                  <dd>
                    {currentInsignia.resultado} % (mínimo{" "}
                    {currentInsignia.resultadoMinimo} %)
                  </dd>
                </div>
                {currentInsignia.codigoVerificacion ? (
                  <div>
                    <dt>Código de verificación</dt>
                    <dd>{currentInsignia.codigoVerificacion}</dd>
                  </div>
                ) : null}
              </dl>
            </section>

            <InsigniaActions
              insignia={currentInsignia}
              syncedWithBackend={syncedWithBackend}
              onInsigniaUpdated={handleInsigniaUpdated}
            />
          </div>
        ) : (
          <section className={styles.empty}>
            <Award size={36} className="text-[#3730A3]" aria-hidden="true" />
            <h2>Aún no tienes insignias emitidas</h2>
            <p>
              Completa y aprueba un curso en la plataforma para obtener tu
              primera insignia de dominio.
            </p>
            <Link href="/mis-cursos" className={styles.primary}>
              Explorar cursos
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}
