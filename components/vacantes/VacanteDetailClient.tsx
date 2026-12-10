'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { CircularMatchBadge } from './CircularMatchBadge';
import { GapSection } from './GapSection';
import { ReportarGapDrawer } from './ReportarGapDrawer';
import {
  fetchVacanteById,
  marcarBrechaIncorrecta,
} from './data/vacantesService';
import {
  MODALIDAD_LABELS,
  type GapItem,
  type ReporteGapPayload,
  type VacanteConCoincidencia,
} from './data/types';

interface VacanteDetailClientProps {
  vacanteId: string;
  initialVacante?: VacanteConCoincidencia | null;
}

export function VacanteDetailClient({
  vacanteId,
  initialVacante = null,
}: VacanteDetailClientProps) {
  const [vacante, setVacante] = useState<VacanteConCoincidencia | null>(
    initialVacante
  );
  const [loading, setLoading] = useState(!initialVacante);
  const [gaps, setGaps] = useState<GapItem[]>(
    initialVacante?.coincidencia.gaps ?? []
  );
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  useEffect(() => {
    if (initialVacante) return;
    let active = true;
    fetchVacanteById(vacanteId)
      .then((data) => {
        if (!active) return;
        setVacante(data);
        setGaps(data?.coincidencia.gaps ?? []);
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
  }, [vacanteId, initialVacante]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F6FC] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl animate-pulse space-y-6">
          <div className="h-8 w-64 rounded-lg bg-[#E4E3F1]" />
          <div className="h-40 rounded-2xl border border-[#E4E3F1] bg-white p-5" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="h-24 rounded-xl bg-[#E4E3F1]/70" />
            <div className="h-24 rounded-xl bg-[#E4E3F1]/70" />
            <div className="h-24 rounded-xl bg-[#E4E3F1]/70" />
          </div>
        </div>
      </div>
    );
  }

  if (errorCarga) {
    return (
      <div className="min-h-screen bg-[#F7F6FC] px-4 py-8 sm:px-6 lg:px-8">
        <div role="alert" className="mx-auto max-w-2xl rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-8 text-center text-[#7A271A]">
          <p className="font-semibold">{errorCarga}</p>
          <Link
            href="/vacantes"
            className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#3730A3] px-5 text-sm font-semibold text-white hover:bg-[#2E2785]"
          >
            Volver a vacantes
          </Link>
        </div>
      </div>
    );
  }

  if (!vacante) {
    return (
      <div className="min-h-screen bg-[#F7F6FC] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#E4E3F1] bg-white p-8 text-center">
          <h1 className="text-lg font-bold text-[#12122B]">
            Vacante no encontrada
          </h1>
          <p className="mt-2 text-sm text-[#4A4A68]">
            Es posible que la vacante haya vencido o ya no esté disponible.
          </p>
          <Link
            href="/vacantes"
            className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#3730A3] px-5 text-sm font-semibold text-white hover:bg-[#2E2785]"
          >
            Volver a vacantes
          </Link>
        </div>
      </div>
    );
  }

  const cvHref = { pathname: '/mis-cvs', query: { vacante_id: vacante.id } };
  const openGapsCount = gaps.filter((g) => g.estado === 'abierto').length;
  const ubicacionTexto =
    vacante.modalidad === 'remoto' ? 'Remoto' : vacante.ciudad;

  const handleSubmitReport = async (payload: ReporteGapPayload) => {
    await Promise.all(
      payload.gapIds.map((gapId) => marcarBrechaIncorrecta(gapId, true))
    );
    setGaps((prev) =>
      prev.map((gap) =>
        payload.gapIds.includes(gap.id)
          ? {
              ...gap,
              estado: 'disputado',
              marcado_incorrecto:
                payload.motivo === 'marcado_incorrecto'
                  ? true
                  : gap.marcado_incorrecto,
              evidencia:
                payload.enlaceEvidencia ||
                payload.archivoNombre ||
                payload.comentario ||
                gap.evidencia,
            }
          : gap
      )
    );
    setIsReportOpen(false);
    setStatusMessage(
      payload.gapIds.length === 1
        ? 'Reporte enviado. Un administrador revisará el gap seleccionado.'
        : `Reporte enviado para ${payload.gapIds.length} gaps. Un administrador los revisará.`
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F6FC] text-[#12122B]">
      <main className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        <header className="mb-5 flex items-center gap-3 lg:mb-6 lg:flex-col lg:items-start lg:gap-2">
          <Link
            href="/vacantes"
            aria-label="Volver a vacantes"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[#4A4A68] transition hover:bg-[#EEEDFC] hover:text-[#3730A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3] lg:px-0 lg:hover:bg-transparent"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden lg:inline">Volver a vacantes</span>
          </Link>

          <h1
            className="text-xl font-bold tracking-tight text-[#12122B] sm:text-2xl lg:text-3xl"
            style={{
              fontFamily:
                'var(--font-talented-grotesk), "Space Grotesk", sans-serif',
            }}
          >
            <span className="lg:hidden">Detalle de la vacante</span>
            <span className="hidden lg:inline">
              Detalle de la vacante y gaps
            </span>
          </h1>
        </header>

        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#52B788] bg-[#EFFAF3] px-4 py-3 text-sm text-[#12122B]"
          >
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="shrink-0 text-xs font-semibold text-[#15803D] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
            >
              Cerrar
            </button>
          </div>
        )}

        <div className="lg:grid lg:grid-cols-[1fr_300px] lg:items-start lg:gap-6">
          <div className="space-y-6">
            <section
              aria-label="Resumen de la vacante"
              className="rounded-2xl border border-[#E4E3F1] bg-white p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h2
                    className="text-lg font-bold leading-snug text-[#12122B] sm:text-xl"
                    style={{
                      fontFamily:
                        'var(--font-talented-grotesk), "Space Grotesk", sans-serif',
                    }}
                  >
                    {vacante.titulo}
                  </h2>
                  <p className="mt-1 text-sm text-[#4A4A68]">
                    {vacante.empresa.nombre} · {ubicacionTexto} ·{' '}
                    {MODALIDAD_LABELS[vacante.modalidad]}
                  </p>
                </div>
                <CircularMatchBadge
                  porcentaje={vacante.coincidencia.porcentaje}
                  size={58}
                />
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#4A4A68]">
                {vacante.resumen}
              </p>

              <div className="mt-3">
                <a
                  href={vacante.enlace_aplicar}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded text-sm font-semibold text-[#3730A3] underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
                >
                  <span>Ver oferta completa</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </section>

            <GapSection
              habilidadesCoincidentes={
                vacante.coincidencia.habilidades_coincidentes
              }
              gaps={gaps}
              onOpenReport={() => setIsReportOpen(true)}
            />
          </div>

          <aside
            aria-label="Acciones de coincidencia"
            className="mt-6 space-y-4 lg:mt-0"
          >
            <div className="hidden rounded-2xl border border-[#E4E3F1] bg-white p-5 lg:block">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6A8A]">
                TU COINCIDENCIA
              </p>
              <p
                className="mt-2 text-4xl font-extrabold tracking-tight text-[#3730A3]"
                style={{
                  fontFamily:
                    'var(--font-talented-grotesk), "Space Grotesk", sans-serif',
                }}
              >
                {vacante.coincidencia.porcentaje} %
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#4A4A68]">
                {openGapsCount > 0
                  ? `Cierra tus ${openGapsCount} ${
                      openGapsCount === 1 ? 'gap' : 'gaps'
                    } para ser el candidato ideal.`
                  : 'Todos tus gaps están en revisión o cerrados.'}
              </p>

              <div className="mt-4 space-y-2.5">
                <Link
                  href="/mis-cursos"
                  className="flex min-h-11 w-full items-center justify-center rounded-xl bg-[#3730A3] px-4 text-center text-sm font-semibold text-white transition hover:bg-[#2E2785] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
                >
                  Tomar curso rápido con IA
                </Link>
                <Link
                  href={cvHref}
                  className="flex min-h-11 w-full items-center justify-center rounded-xl border border-[#3730A3] bg-white px-4 py-2 text-center text-sm font-semibold text-[#3730A3] transition hover:bg-[#EEEDFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
                >
                  Generar CV adaptado para esta vacante
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-[#D99B52] bg-[#FEF6EB] p-4 text-xs leading-relaxed text-[#12122B]">
              <strong className="font-bold">Generado por IA.</strong> Este
              análisis puede contener errores. Usa{' '}
              <span className="lg:hidden">«Reportar»</span>
              <span className="hidden lg:inline">
                «Reportar / Aportar evidencia»
              </span>{' '}
              si algo no es correcto.
            </div>

            <div className="space-y-2.5 pt-2 lg:hidden">
              <Link
                href="/mis-cursos"
                className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#3730A3] px-4 text-center text-sm font-semibold text-white transition hover:bg-[#2E2785] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
              >
                Tomar curso rápido con IA
              </Link>
              <Link
                href={cvHref}
                className="flex min-h-12 w-full items-center justify-center rounded-xl border border-[#3730A3] bg-white px-4 py-2 text-center text-sm font-semibold text-[#3730A3] transition hover:bg-[#EEEDFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
              >
                Generar CV adaptado para esta vacante
              </Link>
            </div>
          </aside>
        </div>
      </main>

      <ReportarGapDrawer
        isOpen={isReportOpen}
        gaps={gaps}
        onClose={() => setIsReportOpen(false)}
        onSubmitReport={handleSubmitReport}
      />
    </div>
  );
}
