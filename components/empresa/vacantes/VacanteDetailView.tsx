'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  cambiarEstadoEmpresaVacante,
  obtenerDetalleEmpresaVacante,
} from './empresaVacantesService';
import {
  ESTADO_META,
  formatSalaryRange,
  formatVacanteDate,
  MODALIDAD_LABELS,
  saveEmpresaVacantes,
  TIPO_LABELS,
  type EmpresaVacante,
  type EstadoVacante,
} from './mockVacantes';

interface VacanteDetailViewProps {
  vacanteId: string;
}

export function VacanteDetailView({ vacanteId }: VacanteDetailViewProps) {
  const [vacante, setVacante] = useState<EmpresaVacante | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    obtenerDetalleEmpresaVacante(vacanteId).then((data) => {
      if (!active) return;
      setVacante(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [vacanteId]);

  const updateEstado = async (nuevoEstado: EstadoVacante, mensaje: string) => {
    const res = await cambiarEstadoEmpresaVacante(vacanteId, nuevoEstado);
    if (res.ok && res.vacante) {
      setVacante(res.vacante);
      setFeedback(mensaje);
      return;
    }
    setVacante((prev) => {
      if (!prev) return prev;
      const next = { ...prev, estado: nuevoEstado };
      saveEmpresaVacantes([next]);
      return next;
    });
    setFeedback(res.error ?? mensaje);
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl py-4">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#E4E3F1]" />
      </div>
    );
  }

  if (!vacante) {
    return (
      <div className="mx-auto w-full max-w-4xl py-4">
        <Link
          href="/empresa/vacantes"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3730A3] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Vacantes
        </Link>
        <div className="mt-6 rounded-2xl border border-[#E4E3F1] bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-[#12122B]">
            Vacante no encontrada
          </h1>
          <p className="mt-2 text-sm text-[#4A4A68]">
            Esta oferta no existe o fue eliminada.
          </p>
        </div>
      </div>
    );
  }

  const estado = ESTADO_META[vacante.estado];
  const isPaused = vacante.estado === 'pausada';
  const isClosed = vacante.estado === 'cerrada';

  const kpis = [
    { label: 'Candidatos', value: String(vacante.candidatosCount) },
    { label: 'Match promedio', value: `${vacante.matchPromedio} %` },
    { label: 'Vistas', value: String(vacante.vistas) },
    { label: 'Guardados', value: String(vacante.guardados) },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Link
            href="/empresa/vacantes"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3730A3] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Vacantes
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif] sm:text-3xl">
              {vacante.tituloDetalle}
            </h1>
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${estado.className}`}
            >
              {estado.label}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/empresa/vacantes/${vacante.id}/editar`}
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#3730A3] bg-white px-4 text-sm font-semibold text-[#3730A3] transition hover:bg-[#EEEDFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
          >
            Editar
          </Link>
          {!isClosed && (
            <button
              type="button"
              onClick={() =>
                updateEstado(
                  isPaused ? 'activa' : 'pausada',
                  isPaused
                    ? 'Vacante reactivada. Ya vuelve a mostrarse a estudiantes.'
                    : 'Vacante pausada temporalmente.'
                )
              }
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#D97706] bg-white px-4 text-sm font-semibold text-[#B45309] transition hover:bg-[#FEF6EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
            >
              {isPaused ? 'Reactivar' : 'Pausar'}
            </button>
          )}
          <button
            type="button"
            disabled={isClosed}
            onClick={() =>
              updateEstado(
                'cerrada',
                'Vacante cerrada. Ya no recibirá nuevas postulaciones.'
              )
            }
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#DC2626] bg-white px-4 text-sm font-semibold text-[#DC2626] transition hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
          >
            {isClosed ? 'Vacante cerrada' : 'Cerrar vacante'}
          </button>
        </div>
      </header>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#52B788] bg-[#EFFAF3] px-4 py-3 text-sm text-[#12122B]"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="shrink-0 text-xs font-semibold text-[#15803D] hover:underline"
          >
            Cerrar
          </button>
        </div>
      )}

      <section
        aria-label="Métricas de la vacante"
        className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        {kpis.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-2xl border border-[#E4E3F1] bg-white p-5"
          >
            <p className="text-xs font-medium text-[#6B6A8A]">{label}</p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-[#3730A3] [font-family:var(--font-talented-grotesk),Arial,sans-serif] sm:text-3xl">
              {value}
            </p>
          </div>
        ))}
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
        <section
          aria-label="Candidatos por coincidencia"
          className="overflow-hidden rounded-2xl border border-[#E4E3F1] bg-white p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
              Candidatos por coincidencia
            </h2>
            <Link
              href="/empresa/candidatos"
              className="inline-flex min-h-9 items-center justify-center rounded-xl border border-[#3730A3] bg-white px-4 text-xs font-semibold text-[#3730A3] transition hover:bg-[#EEEDFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
            >
              Ver todos
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E4E3F1] text-xs font-semibold text-[#6B6A8A]">
                  <th scope="col" className="pb-3 pr-3">
                    Candidato
                  </th>
                  <th scope="col" className="px-3 pb-3">
                    Match
                  </th>
                  <th scope="col" className="px-3 pb-3">
                    Compartió
                  </th>
                  <th scope="col" className="pb-3 pl-3">
                    Acción
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEBF6] text-sm">
                {vacante.candidatos.length > 0 ? (
                  vacante.candidatos.map((cand) => (
                    <tr key={cand.id}>
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#EEEDFC] text-xs font-bold text-[#3730A3]">
                            {cand.iniciales}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#12122B]">
                              {cand.nombre}
                            </p>
                            <p className="truncate text-xs text-[#6B6A8A]">
                              {cand.carrera}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="h-2 w-20 overflow-hidden rounded-full bg-[#E4E3F1]"
                            aria-hidden="true"
                          >
                            <div
                              className="h-full rounded-full bg-[#3730A3]"
                              style={{ width: `${cand.match}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-[#12122B]">
                            {cand.match} %
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-xs text-[#4A4A68]">
                        {cand.compartio}
                      </td>
                      <td className="py-3.5 pl-3">
                        <Link
                          href="/empresa/candidatos"
                          className="inline-flex min-h-9 items-center justify-center rounded-xl border border-[#3730A3] bg-white px-3.5 text-xs font-semibold text-[#3730A3] transition hover:bg-[#EEEDFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
                        >
                          Ver perfil
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-sm text-[#6B6A8A]"
                    >
                      Aún no hay candidatos postulados a esta vacante.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <aside
          aria-label="Información de la vacante"
          className="rounded-2xl border border-[#E4E3F1] bg-white p-5"
        >
          <h2 className="text-base font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            Información
          </h2>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#6B6A8A]">Ubicación</dt>
              <dd className="text-right font-bold text-[#12122B]">
                {vacante.ubicacion}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#6B6A8A]">Modalidad</dt>
              <dd className="text-right font-bold text-[#12122B]">
                {MODALIDAD_LABELS[vacante.modalidad]}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#6B6A8A]">Tipo</dt>
              <dd className="text-right font-bold text-[#12122B]">
                {TIPO_LABELS[vacante.tipo]}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#6B6A8A]">Sueldo</dt>
              <dd className="text-right font-bold text-[#12122B]">
                {formatSalaryRange(vacante.sueldoMin, vacante.sueldoMax)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#6B6A8A]">Vence</dt>
              <dd className="text-right font-bold text-[#12122B]">
                {formatVacanteDate(vacante.fechaCierre, true)}
              </dd>
            </div>
          </dl>

          <div className="mt-5">
            <p className="text-sm font-bold text-[#12122B]">
              Habilidades requeridas
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {vacante.habilidades.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-[#EEEDFC] px-3 py-1 text-xs font-semibold text-[#3730A3]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
