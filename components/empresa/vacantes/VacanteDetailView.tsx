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
  formatVacanteDate,
  MODALIDAD_LABELS,
  TIPO_LABELS,
  ubicacionTexto,
  type EmpresaVacante,
  type EstadoVacante,
} from './modelo';

interface VacanteDetailViewProps {
  vacanteId: string;
}

export function VacanteDetailView({ vacanteId }: VacanteDetailViewProps) {
  const [vacante, setVacante] = useState<EmpresaVacante | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ texto: string; error: boolean } | null>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [confirmarRetiro, setConfirmarRetiro] = useState(false);

  useEffect(() => {
    let active = true;
    obtenerDetalleEmpresaVacante(vacanteId)
      .then((data) => {
        if (active) setVacante(data);
      })
      .catch((e: unknown) => {
        if (active) setErrorCarga(e instanceof Error ? e.message : 'No se pudo cargar la vacante.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [vacanteId]);

  const updateEstado = async (
    nuevoEstado: Exclude<EstadoVacante, 'vencida'>,
    mensaje: string
  ) => {
    setGuardando(true);
    try {
      setVacante(await cambiarEstadoEmpresaVacante(vacanteId, nuevoEstado));
      setFeedback({ texto: mensaje, error: false });
    } catch (e) {
      setFeedback({
        texto: e instanceof Error ? e.message : 'No se pudo cambiar el estado.',
        error: true,
      });
    } finally {
      setGuardando(false);
      setConfirmarRetiro(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl py-4">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#E4E3F1]" />
      </div>
    );
  }

  if (errorCarga) {
    return (
      <div className="mx-auto w-full max-w-4xl py-4">
        <div role="alert" className="rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-8 text-center text-[#7A271A]">
          <p className="font-semibold">{errorCarga}</p>
          <Link href="/empresa/vacantes" className="mt-3 inline-block font-semibold text-[#3730A3] underline">
            Volver a vacantes
          </Link>
        </div>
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
  const isClosed = vacante.estado === 'retirada';
  const isExpired = vacante.estado === 'vencida';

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
              {vacante.titulo}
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
          {!isClosed && !isExpired && (
            <button
              type="button"
              disabled={guardando}
              onClick={() =>
                updateEstado(
                  isPaused ? 'vigente' : 'pausada',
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
            disabled={isClosed || guardando}
            onClick={() => setConfirmarRetiro(true)}
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#DC2626] bg-white px-4 text-sm font-semibold text-[#DC2626] transition hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
          >
            {isClosed ? 'Vacante retirada' : 'Retirar vacante'}
          </button>
        </div>
      </header>

      {confirmarRetiro && (
        <div
          role="alertdialog"
          aria-labelledby="retirar-titulo"
          className="mt-4 rounded-xl border border-[#DC2626] bg-[#FEF2F2] px-4 py-3 text-sm text-[#12122B]"
        >
          <p id="retirar-titulo" className="font-semibold">
            ¿Retirar esta vacante? Es definitivo: deja de mostrarse y no se puede reactivar.
          </p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              disabled={guardando}
              onClick={() => updateEstado('retirada', 'Vacante retirada. Ya no se muestra a estudiantes.')}
              className="min-h-9 rounded-xl bg-[#DC2626] px-4 text-xs font-semibold text-white disabled:opacity-60"
            >
              Sí, retirar
            </button>
            <button
              type="button"
              onClick={() => setConfirmarRetiro(false)}
              className="min-h-9 rounded-xl border border-[#C7C5DF] bg-white px-4 text-xs font-semibold text-[#12122B]"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div
          role={feedback.error ? 'alert' : 'status'}
          aria-live="polite"
          className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm text-[#12122B] ${
            feedback.error ? 'border-[#DC2626] bg-[#FEF2F2]' : 'border-[#52B788] bg-[#EFFAF3]'
          }`}
        >
          <span>{feedback.texto}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="shrink-0 text-xs font-semibold text-[#15803D] hover:underline"
          >
            Cerrar
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
        <section
          aria-label="Descripción de la vacante"
          className="rounded-2xl border border-[#E4E3F1] bg-white p-5"
        >
          <h2 className="text-lg font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            Descripción
          </h2>
          <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-[#4A4A68]">
            {vacante.descripcion || 'Esta vacante no tiene descripción.'}
          </p>
          <div className="mt-5 rounded-xl bg-[#F7F6FC] p-4 text-sm text-[#12122B]">
            <p className="font-semibold">Candidatos</p>
            <p className="mt-1 text-[#4A4A68]">
              Los estudiantes que coinciden con esta vacante aparecen en la sección Candidatos.
            </p>
            <Link
              href="/empresa/candidatos"
              className="mt-2 inline-flex min-h-9 items-center justify-center rounded-xl border border-[#3730A3] bg-white px-4 text-xs font-semibold text-[#3730A3] transition hover:bg-[#EEEDFC]"
            >
              Ver candidatos
            </Link>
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
                {ubicacionTexto(vacante)}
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
              <dt className="text-[#6B6A8A]">Publicada</dt>
              <dd className="text-right font-bold text-[#12122B]">
                {formatVacanteDate(vacante.publicadaEn.slice(0, 10), true)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#6B6A8A]">Vence</dt>
              <dd className="text-right font-bold text-[#12122B]">
                {formatVacanteDate(vacante.venceEn, true)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#6B6A8A]">Postulación</dt>
              <dd className="min-w-0 truncate text-right font-bold text-[#3730A3]">
                <a href={vacante.enlaceAplicar} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {vacante.enlaceAplicar.replace(/^mailto:/, '')}
                </a>
              </dd>
            </div>
          </dl>

          <div className="mt-5">
            <p className="text-sm font-bold text-[#12122B]">
              Habilidades requeridas
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {vacante.habilidades.length === 0 ? (
                <span className="text-xs text-[#6B6A8A]">Sin habilidades registradas.</span>
              ) : (
                vacante.habilidades.map((skill) => (
                  <span
                    key={skill.id}
                    className="rounded-full bg-[#EEEDFC] px-3 py-1 text-xs font-semibold text-[#3730A3]"
                    title={skill.obligatoria ? 'Obligatoria' : 'Deseable'}
                  >
                    {skill.nombre}
                    {skill.obligatoria ? '' : ' (deseable)'}
                  </span>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
