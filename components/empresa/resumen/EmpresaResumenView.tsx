"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { getStoredAccessToken } from "@/components/auth/authService";
import { Card, Chip, ProgressBar } from "@/components/ui";
import { candidates } from "@/components/empresa/candidatos/data";
import {
  EMPRESA_PROFILE,
  MOCK_VACANTES,
} from "@/components/empresa/vacantes/mockVacantes";
import { cx } from "@/lib/cx";
import s from "./resumen.module.css";

// shortcut: métricas agregadas locales, conectar con API de resumen de empresa cuando exista
const WEEKLY_CANDIDATES = [
  { week: "S1", count: 6 },
  { week: "S2", count: 9 },
  { week: "S3", count: 8 },
  { week: "S4", count: 12 },
  { week: "S5", count: 15 },
  { week: "S6", count: 14 },
  { week: "S7", count: 19 },
  { week: "S8", count: 23, highlight: true },
];

const SPARK_VACANTES = [45, 52, 58, 65, 72, 82, 92];
const SPARK_CANDIDATOS = [28, 36, 44, 55, 66, 78, 100];

const EXPIRING_VACANTES = [
  { id: "frontend-jr", title: "Frontend Jr.", dueLabel: "Vence el 30 nov" },
  { id: "soporte-ti", title: "Soporte TI", dueLabel: "Vence el 15 dic" },
];

const TOP_VACANTES = MOCK_VACANTES.slice(0, 3);
const TOP_CANDIDATES = candidates.slice(0, 3);
const MAX_WEEKLY = Math.max(...WEEKLY_CANDIDATES.map((w) => w.count));
const MAX_VACANTE_COUNT = Math.max(
  ...TOP_VACANTES.map((v) => v.candidatosCount),
  1
);

export function EmpresaResumenView() {
  const [companyName, setCompanyName] = useState(EMPRESA_PROFILE.nombre);
  const [activeVacanciesCount, setActiveVacanciesCount] = useState(4);
  const [rating, setRating] = useState<string>("4.2");
  const [expiringVacancies, setExpiringVacancies] =
    useState(EXPIRING_VACANTES);
  const [recentReview, setRecentReview] = useState<{
    stars: number;
    comment: string;
    unanswered: boolean;
  }>({
    stars: 5,
    comment: "Proceso claro, respondieron en 3 días.",
    unanswered: true,
  });

  useEffect(() => {
    const token = getStoredAccessToken();
    if (!token) return;

    const headers = { Authorization: `Bearer ${token}` };
    let active = true;

    async function loadSummary() {
      try {
        const [perfilRes, vacantesRes] = await Promise.all([
          fetch("/empresa/resumen/resumen-api/empresa/perfil", {
            headers,
            cache: "no-store",
          }),
          fetch("/empresa/resumen/resumen-api/empresa/vacantes", {
            headers,
            cache: "no-store",
          }),
        ]);

        let empresaId: string | null = null;
        if (perfilRes.ok && active) {
          const perfil = (await perfilRes.json()) as {
            id?: string;
            nombre?: string;
          };
          if (perfil.nombre) setCompanyName(perfil.nombre);
          empresaId = perfil.id ?? null;
        }

        if (vacantesRes.ok && active) {
          const vacantes = (await vacantesRes.json()) as Array<{
            id: string;
            titulo: string;
            estado: string;
            vence_en: string | null;
          }>;
          const vigentes = vacantes.filter((v) => v.estado === "vigente");
          setActiveVacanciesCount(vigentes.length);

          const proximas = vigentes
            .filter((v) => Boolean(v.vence_en))
            .sort((a, b) =>
              (a.vence_en ?? "").localeCompare(b.vence_en ?? "")
            )
            .slice(0, 3)
            .map((v) => ({
              id: v.id,
              title: v.titulo,
              dueLabel: `Vence el ${new Date(v.vence_en as string).toLocaleDateString("es-MX", { day: "numeric", month: "short" })}`,
            }));
          if (proximas.length > 0) setExpiringVacancies(proximas);
        }

        if (empresaId && active) {
          const [empRes, resenasRes] = await Promise.all([
            fetch(`/empresa/resumen/resumen-api/empresas/${empresaId}`, {
              headers,
              cache: "no-store",
            }),
            fetch(
              `/empresa/resumen/resumen-api/empresas/${empresaId}/resenas?por_pagina=1`,
              { headers, cache: "no-store" }
            ),
          ]);
          if (empRes.ok && active) {
            const emp = (await empRes.json()) as {
              calificacion?: number | null;
            };
            if (typeof emp.calificacion === "number") {
              setRating(emp.calificacion.toFixed(1));
            }
          }
          if (resenasRes.ok && active) {
            const data = (await resenasRes.json()) as {
              resenas?: Array<{
                promedio?: number;
                comentario?: string | null;
                aclaracion?: string | null;
              }>;
            };
            const first = data.resenas?.[0];
            if (first) {
              setRecentReview({
                stars: Math.max(1, Math.min(5, Math.round(first.promedio ?? 5))),
                comment:
                  first.comentario ??
                  "Sin comentario escrito en esta reseña.",
                unanswered: !first.aclaracion,
              });
            }
          }
        }
      } catch {
        // Mantiene los valores por defecto si el backend no responde
      }
    }

    loadSummary();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={s.page}>
      <header className={s.header}>
        <div>
          <h1 className={s.title}>Resumen</h1>
          <p className={s.subtitle}>
            {companyName} · últimos 30 días
          </p>
        </div>
        <Link
          href="/empresa/vacantes/nueva"
          className={cx(s.linkBtn, s.primaryLink)}
        >
          Publicar vacante
        </Link>
      </header>

      <section className={s.kpiGrid} aria-label="Indicadores clave">
        <Card className={s.kpiCard}>
          <span className={s.kpiLabel}>Vacantes activas</span>
          <div className={s.kpiBody}>
            <span className={s.kpiValue}>{activeVacanciesCount}</span>
            <div className={s.sparkline} aria-hidden="true">
              {SPARK_VACANTES.map((h, i) => (
                <span key={i} className={s.sparkBar} style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div>
            <Chip tone="ok">▲ 1 nueva</Chip>
          </div>
        </Card>

        <Card className={s.kpiCard}>
          <span className={s.kpiLabel}>Candidatos nuevos</span>
          <div className={s.kpiBody}>
            <span className={s.kpiValue}>23</span>
            <div className={s.sparkline} aria-hidden="true">
              {SPARK_CANDIDATOS.map((h, i) => (
                <span key={i} className={s.sparkBar} style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div>
            <Chip tone="ok">▲ 21 %</Chip>
          </div>
        </Card>

        <Card className={s.kpiCard}>
          <span className={s.kpiLabel}>Match promedio</span>
          <div className={s.kpiBody}>
            <span className={s.kpiValue}>78 %</span>
          </div>
        </Card>

        <Card className={s.kpiCard}>
          <span className={s.kpiLabel}>Calificación</span>
          <div className={s.kpiBody}>
            <span className={s.kpiValue} aria-label={`${rating} de 5 estrellas`}>
              {rating}
              <Star size={24} fill="currentColor" aria-hidden="true" />
            </span>
          </div>
        </Card>
      </section>

      <section className={s.chartsGrid} aria-label="Actividad de candidatos">
        <Card className={s.sectionCard}>
          <h2 className={s.cardTitle}>Candidatos nuevos por semana</h2>
          <ul
            className={s.weekChart}
            aria-label="Candidatos nuevos por semana de S1 a S8"
          >
            {WEEKLY_CANDIDATES.map((item) => (
              <li key={item.week} className={s.weekCol}>
                <span className={s.weekCount}>{item.count}</span>
                <div className={s.weekTrack} aria-hidden="true">
                  <div
                    className={cx(
                      s.weekBar,
                      item.highlight && s.weekBarHighlight
                    )}
                    style={{
                      height: `${Math.round((item.count / MAX_WEEKLY) * 100)}%`,
                    }}
                  />
                </div>
                <span className={s.weekLabel}>{item.week}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className={s.sectionCard}>
          <h2 className={s.cardTitle}>Candidatos por vacante</h2>
          <ul className={s.breakdownList}>
            {TOP_VACANTES.map((vacante) => {
              const pct = Math.round(
                (vacante.candidatosCount / MAX_VACANTE_COUNT) * 100
              );
              return (
                <li key={vacante.id} className={s.breakdownItem}>
                  <div className={s.breakdownRow}>
                    <span>{vacante.titulo}</span>
                    <span className={s.breakdownCount}>
                      {vacante.candidatosCount}
                    </span>
                  </div>
                  <ProgressBar
                    value={pct}
                    label={`${vacante.titulo}: ${vacante.candidatosCount} candidatos`}
                  />
                </li>
              );
            })}
          </ul>
        </Card>
      </section>

      <Card className={s.sectionCard}>
        <div className={s.cardHeader}>
          <h2 id="candidatos-destacados-heading" className={s.cardTitle}>
            Candidatos destacados
          </h2>
          <Link
            href="/empresa/candidatos"
            className={cx(s.linkBtn, s.secondaryLink, s.smLink)}
          >
            Ver todos
          </Link>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="candidatos-destacados-heading"
          className={s.tableWrapper}
        >
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Candidato</th>
                <th scope="col">Vacante</th>
                <th scope="col">Match</th>
                <th scope="col">Acción</th>
              </tr>
            </thead>
            <tbody>
              {TOP_CANDIDATES.map((candidate) => (
                <tr key={candidate.id}>
                  <th scope="row">
                    <div className={s.candidateCell}>
                      <span className={s.avatar} aria-hidden="true">
                        {candidate.initials}
                      </span>
                      <div>
                        <div className={s.candidateName}>{candidate.name}</div>
                        <div className={s.candidateSub}>
                          {candidate.headline}
                        </div>
                      </div>
                    </div>
                  </th>
                  <td>{candidate.vacancy}</td>
                  <td>
                    <div className={s.matchCell}>
                      <div className={s.matchBarWrap}>
                        <ProgressBar
                          value={candidate.match}
                          label={`Match de ${candidate.name}: ${candidate.match} por ciento`}
                        />
                      </div>
                      <span className={s.matchPct}>{candidate.match} %</span>
                    </div>
                  </td>
                  <td>
                    <Link
                      href={`/empresa/candidatos/${candidate.id}`}
                      className={cx(s.linkBtn, s.secondaryLink, s.smLink)}
                    >
                      Ver perfil
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <section className={s.bottomGrid} aria-label="Vacantes y reseñas">
        <Card className={s.sectionCard}>
          <div className={s.cardHeader}>
            <h2 className={s.cardTitle}>Vacantes por vencer</h2>
            <Link
              href="/empresa/vacantes"
              className={cx(s.linkBtn, s.secondaryLink, s.smLink)}
            >
              Ver vacantes
            </Link>
          </div>
          <ul className={s.expiringList}>
            {expiringVacancies.map((item) => (
              <li key={item.id} className={s.expiringItem}>
                <div>
                  <div className={s.expiringTitle}>{item.title}</div>
                  <div className={s.expiringDate}>{item.dueLabel}</div>
                </div>
                <Link
                  href={`/empresa/vacantes/${item.id}`}
                  className={cx(s.linkBtn, s.secondaryLink, s.smLink)}
                >
                  Ver detalle
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card className={s.sectionCard}>
          <div className={s.cardHeader}>
            <h2 className={s.cardTitle}>Reseña reciente</h2>
            <Chip tone={recentReview.unanswered ? "gap" : "ok"}>
              {recentReview.unanswered ? "Sin responder" : "Respondida"}
            </Chip>
          </div>
          <div
            className={s.stars}
            aria-label={`${recentReview.stars} de 5 estrellas`}
          >
            {"★".repeat(recentReview.stars)}
          </div>
          <p className={s.reviewText}>{recentReview.comment}</p>
          <div className={s.reviewFooter}>
            <Link
              href="/empresa/resenas"
              className={cx(s.linkBtn, s.secondaryLink, s.fullLink)}
            >
              Responder
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}
