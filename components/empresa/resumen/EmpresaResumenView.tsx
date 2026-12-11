"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";
import { Card, ProgressBar } from "@/components/ui";
import {
  iniciales,
  listarCandidatos,
  titular,
  type EstadoSeguimiento,
  type ListaCandidatos,
} from "@/components/empresa/candidatos/candidatosService";
import { listarEmpresaVacantes } from "@/components/empresa/vacantes/empresaVacantesService";
import type { EmpresaVacante } from "@/components/empresa/vacantes/modelo";
import { apiJson } from "@/lib/api";
import { cx } from "@/lib/cx";
import s from "./resumen.module.css";

interface Resena {
  promedio: number;
  comentario: string | null;
  creado_en: string;
}

const SEGUIMIENTO: { clave: EstadoSeguimiento; etiqueta: string }[] = [
  { clave: "nuevo", etiqueta: "Nuevos (sin revisar)" },
  { clave: "guardado", etiqueta: "Guardados" },
  { clave: "descartado", etiqueta: "Descartados" },
];

/** Resumen de la empresa con datos reales: vacantes, candidatos, calificación y reseña reciente. */
export function EmpresaResumenView() {
  const [nombre, setNombre] = useState("");
  const [vacantes, setVacantes] = useState<EmpresaVacante[] | null>(null);
  const [candidatos, setCandidatos] = useState<ListaCandidatos | null>(null);
  const [calificacion, setCalificacion] = useState<number | null>(null);
  const [totalResenas, setTotalResenas] = useState(0);
  const [resena, setResena] = useState<Resena | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    (async () => {
      try {
        const perfil = await apiJson<{ id: string; nombre: string }>("/empresa/perfil");
        if (!vigente) return;
        setNombre(perfil.nombre || "Tu empresa");
        const [vs, cs, emp, rs] = await Promise.all([
          listarEmpresaVacantes(),
          listarCandidatos().catch(() => null),
          apiJson<{ calificacion: number | null; num_resenas: number }>(`/empresas/${perfil.id}`).catch(() => null),
          apiJson<{ resenas: Resena[] }>(`/empresas/${perfil.id}/resenas?por_pagina=1`).catch(() => null),
        ]);
        if (!vigente) return;
        setVacantes(vs);
        setCandidatos(cs);
        setCalificacion(emp?.calificacion ?? null);
        setTotalResenas(emp?.num_resenas ?? 0);
        setResena(rs?.resenas[0] ?? null);
      } catch (e) {
        if (vigente) setError(e instanceof Error ? e.message : "No se pudo cargar el resumen.");
      }
    })();
    return () => {
      vigente = false;
    };
  }, []);

  const activas = vacantes?.filter((v) => v.estado === "vigente") ?? [];
  const lista = useMemo(() => candidatos?.candidatos ?? [], [candidatos]);
  const matchPromedio = lista.length ? Math.round(lista.reduce((a, c) => a + c.porcentaje, 0) / lista.length) : null;

  const porVacante = useMemo(() => {
    const mapa = new Map<string, { titulo: string; cuenta: number }>();
    for (const c of lista) {
      const actual = mapa.get(c.vacanteId) ?? { titulo: c.vacante, cuenta: 0 };
      actual.cuenta += 1;
      mapa.set(c.vacanteId, actual);
    }
    return [...mapa.entries()].map(([id, v]) => ({ id, ...v })).sort((a, b) => b.cuenta - a.cuenta).slice(0, 5);
  }, [lista]);
  const maxVacante = Math.max(1, ...porVacante.map((v) => v.cuenta));

  const destacados = lista.filter((c) => c.seguimiento !== "descartado").slice(0, 3);
  const porVencer = activas
    .filter((v) => v.venceEn)
    .sort((a, b) => a.venceEn.localeCompare(b.venceEn))
    .slice(0, 3);

  if (error) {
    return (
      <div role="alert" className="rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-5 text-sm text-[#7A271A]">
        {error}
      </div>
    );
  }

  const cargando = vacantes === null;
  const valor = (v: string | number | null) =>
    cargando ? <span aria-label="Cargando" className="esqueleto inline-block h-7 w-14 rounded-lg align-middle" /> : v ?? "—";
  // Líneas con brillo mientras carga, en lugar de un texto «Cargando…».
  const lineas = (n = 3) => (
    <div aria-hidden="true" className="flex flex-col gap-3.5">
      {Array.from({ length: n }, (_, i) => (
        <div key={i}>
          <div className="esqueleto h-3.5 w-2/5 rounded-full" />
          <div className="esqueleto mt-2 h-2 w-full rounded-full" />
        </div>
      ))}
    </div>
  );

  return (
    <div className={s.page}>
      <header className={s.header}>
        <div>
          <h1 className={s.title}>Resumen</h1>
          <p className={s.subtitle}>{nombre || <span aria-hidden="true" className="esqueleto inline-block h-3.5 w-28 rounded-full align-middle" />}</p>
        </div>
        <Link href="/empresa/vacantes/nueva" className={cx(s.linkBtn, s.primaryLink)}>
          Publicar vacante
        </Link>
      </header>

      <section className={s.kpiGrid} aria-label="Indicadores clave">
        <Card className={s.kpiCard}>
          <span className={s.kpiLabel}>Vacantes activas</span>
          <div className={s.kpiBody}>
            <span className={s.kpiValue}>{valor(activas.length)}</span>
          </div>
        </Card>
        <Card className={s.kpiCard}>
          <span className={s.kpiLabel}>Candidatos sin revisar</span>
          <div className={s.kpiBody}>
            <span className={s.kpiValue}>{valor(candidatos ? candidatos.conteo.nuevo : null)}</span>
          </div>
        </Card>
        <Card className={s.kpiCard}>
          <span className={s.kpiLabel}>Match promedio</span>
          <div className={s.kpiBody}>
            <span className={s.kpiValue}>{valor(matchPromedio === null ? null : `${matchPromedio} %`)}</span>
          </div>
        </Card>
        <Card className={s.kpiCard}>
          <span className={s.kpiLabel}>Calificación</span>
          <div className={s.kpiBody}>
            <span
              className={s.kpiValue}
              aria-label={calificacion === null ? "Sin reseñas" : `${calificacion.toFixed(1)} de 5 estrellas`}
            >
              {calificacion === null ? valor(cargando ? null : "—") : calificacion.toFixed(1)}
              {calificacion !== null && <Star size={24} fill="currentColor" aria-hidden="true" />}
            </span>
          </div>
        </Card>
      </section>

      <section className={s.chartsGrid} aria-label="Candidatos">
        <Card className={s.sectionCard}>
          <h2 className={s.cardTitle}>Seguimiento de candidatos</h2>
          {cargando ? lineas(3) : (
          <ul className={s.breakdownList}>
            {SEGUIMIENTO.map(({ clave, etiqueta }) => {
              const n = candidatos?.conteo[clave] ?? 0;
              const total = Math.max(1, lista.length);
              return (
                <li key={clave} className={s.breakdownItem}>
                  <div className={s.breakdownRow}>
                    <span>{etiqueta}</span>
                    <span className={s.breakdownCount}>{n}</span>
                  </div>
                  <ProgressBar value={Math.round((n / total) * 100)} label={`${etiqueta}: ${n}`} />
                </li>
              );
            })}
          </ul>
          )}
        </Card>

        <Card className={s.sectionCard}>
          <h2 className={s.cardTitle}>Candidatos por vacante</h2>
          {cargando ? lineas(3) : porVacante.length === 0 ? (
            <p className="text-sm text-pizarra">Aún no hay candidatos para tus vacantes.</p>
          ) : (
            <ul className={s.breakdownList}>
              {porVacante.map((v) => (
                <li key={v.id} className={s.breakdownItem}>
                  <div className={s.breakdownRow}>
                    <span>{v.titulo}</span>
                    <span className={s.breakdownCount}>{v.cuenta}</span>
                  </div>
                  <ProgressBar value={Math.round((v.cuenta / maxVacante) * 100)} label={`${v.titulo}: ${v.cuenta} candidatos`} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      <Card className={s.sectionCard}>
        <div className={s.cardHeader}>
          <h2 id="candidatos-destacados-heading" className={s.cardTitle}>
            Candidatos destacados
          </h2>
          <Link href="/empresa/candidatos" className={cx(s.linkBtn, s.secondaryLink, s.smLink)}>
            Ver todos
          </Link>
        </div>
        {cargando ? lineas(3) : destacados.length === 0 ? (
          <p className="text-sm text-pizarra">Sin candidatos por ahora.</p>
        ) : (
          <div tabIndex={0} role="region" aria-labelledby="candidatos-destacados-heading" className={s.tableWrapper}>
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
                {destacados.map((c) => (
                  <tr key={`${c.estudianteId}-${c.vacanteId}`}>
                    <th scope="row">
                      <div className={s.candidateCell}>
                        <span className={s.avatar} aria-hidden="true">
                          {iniciales(c.nombre)}
                        </span>
                        <div>
                          <div className={s.candidateName}>{c.nombre}</div>
                          <div className={s.candidateSub}>{titular(c)}</div>
                        </div>
                      </div>
                    </th>
                    <td>{c.vacante}</td>
                    <td>
                      <div className={s.matchCell}>
                        <div className={s.matchBarWrap}>
                          <ProgressBar value={c.porcentaje} label={`Match de ${c.nombre}: ${c.porcentaje} por ciento`} />
                        </div>
                        <span className={s.matchPct}>{c.porcentaje} %</span>
                      </div>
                    </td>
                    <td>
                      <Link
                        href={`/empresa/candidatos/${c.estudianteId}?vacante=${c.vacanteId}`}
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
        )}
      </Card>

      <section className={s.bottomGrid} aria-label="Vacantes y reseñas">
        <Card className={s.sectionCard}>
          <div className={s.cardHeader}>
            <h2 className={s.cardTitle}>Vacantes por vencer</h2>
            <Link href="/empresa/vacantes" className={cx(s.linkBtn, s.secondaryLink, s.smLink)}>
              Ver vacantes
            </Link>
          </div>
          {cargando ? lineas(2) : porVencer.length === 0 ? (
            <p className="text-sm text-pizarra">No tienes vacantes activas con fecha de cierre.</p>
          ) : (
            <ul className={s.expiringList}>
              {porVencer.map((v) => (
                <li key={v.id} className={s.expiringItem}>
                  <div>
                    <div className={s.expiringTitle}>{v.titulo}</div>
                    <div className={s.expiringDate}>
                      Vence el {new Date(`${v.venceEn}T12:00:00`).toLocaleDateString("es-MX", { day: "numeric", month: "short" })}
                    </div>
                  </div>
                  <Link href={`/empresa/vacantes/${v.id}`} className={cx(s.linkBtn, s.secondaryLink, s.smLink)}>
                    Ver detalle
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className={s.sectionCard}>
          <div className={s.cardHeader}>
            <h2 className={s.cardTitle}>Reseña reciente</h2>
            {!cargando ? <span className="text-xs text-pizarra">{totalResenas} en total</span> : null}
          </div>
          {resena ? (
            <>
              <div className={s.stars} aria-label={`${Math.round(resena.promedio)} de 5 estrellas`}>
                {"★".repeat(Math.max(1, Math.min(5, Math.round(resena.promedio))))}
              </div>
              <p className={s.reviewText}>{resena.comentario ?? "Sin comentario, solo calificación."}</p>
            </>
          ) : (
            cargando ? lineas(1) : <p className="text-sm text-pizarra">Aún no hay reseñas de tu empresa.</p>
          )}
          <div className={s.reviewFooter}>
            <Link href="/empresa/resenas" className={cx(s.linkBtn, s.secondaryLink, s.fullLink)}>
              Ver reseñas
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}
