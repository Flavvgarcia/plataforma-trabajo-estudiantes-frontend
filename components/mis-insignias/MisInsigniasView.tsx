"use client";

import { Award } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { InsigniaActions } from "./InsigniaActions";
import { InsigniaEmblem } from "./InsigniaEmblem";
import {
  fetchMisInsignias,
  updateInsigniaVisibility,
  type InsigniasResult,
} from "./insigniasService";
import styles from "./insignia.module.css";
import type { Insignia } from "./types";

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

type InsigniasState = { status: "loading" } | InsigniasResult<Insignia[]>;

export function MisInsigniasView() {
  const [state, setState] = useState<InsigniasState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetchMisInsignias(controller.signal).then((result) => {
      if (!controller.signal.aborted) setState(result);
    });
    return () => controller.abort();
  }, [attempt]);

  const items = state.status === "success" ? state.data : [];
  const currentInsignia = items.find((item) => item.id === selectedId) ?? items[0];

  function retry() {
    setState({ status: "loading" });
    setAttempt((previous) => previous + 1);
  }

  async function changeVisibility(isPublic: boolean) {
    if (!currentInsignia || saving) return;

    setSaveError(null);
    setSaving(true);
    const result = await updateInsigniaVisibility(currentInsignia.id, isPublic);
    setSaving(false);

    if (result.status === "session-required" || result.status === "forbidden") {
      setState(result);
      return;
    }
    if (result.status !== "success") {
      setSaveError(result.message);
      return;
    }

    const updated = result.data;
    setState((previous) =>
      previous.status === "success"
        ? {
            status: "success",
            data: previous.data.map((item) => (item.id === updated.id ? updated : item)),
          }
        : previous,
    );
  }

  return (
    <div className={styles.shell}>
      <div className={styles.main}>
        <header className={styles.header}>
          <h1 className="text-[24px] font-bold tracking-tight sm:text-[28px]">Mis insignias</h1>
          <p className="mt-1 text-[14px] text-pizarra">
            Cada insignia muestra el curso que aprobaste y tu resultado. Tú decides si es pública.
          </p>
        </header>

        {state.status === "loading" ? (
          <div className={styles.columns} aria-busy="true">
            <span className="sr-only" role="status">Cargando tus insignias…</span>
            <div aria-hidden="true" className={styles.card}>
              <div className="esqueleto size-36 rounded-[28px]" />
              <div className="esqueleto mt-5 h-6 w-40 rounded-lg" />
              <div className="esqueleto mt-2.5 h-4 w-48 rounded-full" />
              <div className="mt-6 w-full space-y-3.5">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex justify-between gap-4">
                    <div className="esqueleto h-3.5 w-28 rounded-full" />
                    <div className="esqueleto h-3.5 w-20 rounded-full" />
                  </div>
                ))}
              </div>
            </div>
            <div aria-hidden="true" className="space-y-3">
              <div className="esqueleto h-16 w-full rounded-xl" />
              <div className="esqueleto h-16 w-full rounded-xl" />
              <div className="esqueleto h-11 w-full rounded-xl" />
              <div className="esqueleto h-11 w-full rounded-xl" />
            </div>
          </div>
        ) : null}

        {state.status === "session-required" || state.status === "forbidden" ? (
          <section className={styles.empty}>
            <h2>{state.status === "forbidden" ? "Acceso para estudiantes" : "Sesión requerida"}</h2>
            <p>{state.message}</p>
            <Link href="/login" className={styles.primary}>
              Iniciar sesión
            </Link>
          </section>
        ) : null}

        {state.status === "error" ? (
          <section className={styles.empty}>
            <h2>No se pudieron cargar tus insignias</h2>
            <p role="alert">{state.message}</p>
            <button type="button" className={styles.primary} onClick={retry}>
              Reintentar
            </button>
          </section>
        ) : null}

        {state.status === "success" && !currentInsignia ? (
          <section className={styles.empty}>
            <Award size={36} className="text-marca" aria-hidden="true" />
            <h2>Aún no tienes insignias emitidas</h2>
            <p>Completa y aprueba un curso para obtener tu primera insignia de dominio.</p>
            <Link href="/mis-cursos" className={styles.primary}>
              Explorar cursos
            </Link>
          </section>
        ) : null}

        {items.length > 1 ? (
          <div className={styles.selector} role="group" aria-label="Tus insignias">
            {items.map((item) => {
              const active = currentInsignia?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  disabled={saving}
                  onClick={() => {
                    setSelectedId(item.id);
                    setSaveError(null);
                  }}
                  className={`${styles.selectorItem} ${active ? styles.selectorItemActive : ""}`}
                >
                  {item.habilidad.nombre} ({item.resultado} %)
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
                Insignia de {currentInsignia.emisor}
                {currentInsignia.nivel ? ` · Nivel ${currentInsignia.nivel}` : null}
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
                      {dateFormatter.format(new Date(currentInsignia.fechaObtencion))}
                    </time>
                  </dd>
                </div>
                <div>
                  <dt>Resultado</dt>
                  <dd>{currentInsignia.resultado} %</dd>
                </div>
                {currentInsignia.codigoVerificacion ? (
                  <div>
                    <dt>Código de verificación</dt>
                    <dd>
                      {currentInsignia.visibilidad === "publica" ? (
                        <a
                          href={`/verificar/${currentInsignia.codigoVerificacion}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                        >
                          {currentInsignia.codigoVerificacion}
                        </a>
                      ) : (
                        currentInsignia.codigoVerificacion
                      )}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </section>

            <InsigniaActions
              isPublic={currentInsignia.visibilidad === "publica"}
              saving={saving}
              saveError={saveError}
              onVisibilityChange={changeVisibility}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
