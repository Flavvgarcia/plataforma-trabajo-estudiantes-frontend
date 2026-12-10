'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarDays, Clock, FileText, GraduationCap, MapPin } from 'lucide-react';
import { CircularMatchBadge } from './CircularMatchBadge';
import { GapSection } from './GapSection';
import { ReportarGapDrawer } from './ReportarGapDrawer';
import {
  fetchVacanteById,
  marcarBrechaIncorrecta,
} from './data/vacantesService';
import { diasParaVencer } from './VacanteCard';
import {
  MODALIDAD_LABELS,
  TIPO_VACANTE_LABELS,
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
    return <VacanteDetalleEsqueleto />;
  }

  if (errorCarga) {
    return (
      <div className="py-6">
        <div role="alert" className="mx-auto max-w-2xl rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-8 text-center text-[#7A271A]">
          <p className="font-semibold">{errorCarga}</p>
          <Link
            href="/vacantes"
            className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-marca px-5 text-sm font-semibold text-white hover:bg-marca-oscuro"
          >
            Volver a vacantes
          </Link>
        </div>
      </div>
    );
  }

  if (!vacante) {
    return (
      <div className="py-6">
        <div className="mx-auto max-w-2xl rounded-2xl border border-linea bg-white p-8 text-center">
          <h1 className="text-[18px]! font-bold text-tinta">
            Vacante no encontrada
          </h1>
          <p className="mt-2 text-sm text-pizarra">
            Es posible que la vacante haya vencido o ya no esté disponible.
          </p>
          <Link
            href="/vacantes"
            className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-marca px-5 text-sm font-semibold text-white hover:bg-marca-oscuro"
          >
            Volver a vacantes
          </Link>
        </div>
      </div>
    );
  }

  const cvHref = { pathname: '/mis-cvs', query: { vacante_id: vacante.id } };
  const openGapsCount = gaps.filter((g) => g.estado === 'abierto').length;
  const lugar =
    vacante.modalidad === 'remoto'
      ? 'Remoto'
      : [vacante.ciudad, vacante.estado_mx].filter(Boolean).join(', ');
  const dias = diasParaVencer(vacante.vence_en);
  const publicada = new Date(vacante.publicada_en);
  const cursoSugerido = gaps.find((g) => g.estado === 'abierto' && g.cursos_sugeridos?.length)?.cursos_sugeridos?.[0];
  const cursoHref = cursoSugerido ? `/mis-cursos?curso=${encodeURIComponent(cursoSugerido.id_externo)}` : '/mis-cursos';
  const esDirecta = vacante.fuente.tipo === 'directa';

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
        ? 'Listo: marcamos ese gap como «en revisión».'
        : `Listo: marcamos ${payload.gapIds.length} gaps como «en revisión».`
    );
  };

  return (
    <div className="text-tinta">
      <div className="mx-auto w-full max-w-6xl py-2 lg:py-4">
        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#52B788] bg-[#EFFAF3] px-4 py-3 text-sm text-tinta"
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
            <section aria-labelledby="vacante-titulo" className="rounded-3xl border border-linea bg-white p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <Link href={`/empresas/${vacante.empresa.id}`} className="text-[14px] font-semibold text-pizarra hover:text-marca hover:underline">
                    {vacante.empresa.nombre}
                  </Link>
                  <h1 id="vacante-titulo" className="mt-0.5 text-[22px]! font-bold leading-tight tracking-tight sm:text-[26px]!">
                    {vacante.titulo}
                  </h1>
                </div>
                <CircularMatchBadge porcentaje={vacante.coincidencia.porcentaje} size={64} />
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-tinte px-2.5 py-1 text-xs font-semibold text-marca">{MODALIDAD_LABELS[vacante.modalidad]}</span>
                <span className="rounded-full bg-tinte px-2.5 py-1 text-xs font-semibold text-marca">{TIPO_VACANTE_LABELS[vacante.tipo]}</span>
                {vacante.carreras.slice(0, 3).map((c) => (
                  <span key={c} className="rounded-full border border-linea px-2.5 py-1 text-xs font-semibold text-pizarra">{c}</span>
                ))}
              </div>

              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-pizarra">
                {lugar ? (
                  <li className="inline-flex items-center gap-1.5"><MapPin size={15} aria-hidden="true" /> {lugar}</li>
                ) : null}
                {!Number.isNaN(publicada.getTime()) ? (
                  <li className="inline-flex items-center gap-1.5">
                    <CalendarDays size={15} aria-hidden="true" /> Publicada el {publicada.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}
                  </li>
                ) : null}
                {dias !== null && dias >= 0 ? (
                  <li className={`inline-flex items-center gap-1.5 ${dias <= 5 ? 'font-semibold text-[#B54708]' : ''}`}>
                    <Clock size={15} aria-hidden="true" /> {dias === 0 ? 'Vence hoy' : `Vence en ${dias} ${dias === 1 ? 'día' : 'días'}`}
                  </li>
                ) : null}
              </ul>

              {vacante.resumen ? (
                <p className="mt-4 whitespace-pre-line text-[14.5px] leading-relaxed text-tinta">{vacante.resumen}</p>
              ) : null}

              <div className="mt-5 flex flex-col gap-2 border-t border-linea pt-4 sm:flex-row sm:items-center">
                <a
                  href={vacante.enlace_aplicar}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-marca px-5 text-sm font-semibold text-white transition hover:bg-marca-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
                >
                  {esDirecta ? 'Postularme' : `Postularme en ${vacante.fuente.nombre}`}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <p className="text-[12px] text-pizarra sm:ml-1">
                  {esDirecta ? 'Publicada directamente en Talented.' : `Se abre la oferta original en ${vacante.fuente.nombre}.`}
                </p>
              </div>
            </section>

            <GapSection
              habilidadesCoincidentes={vacante.coincidencia.habilidades_coincidentes}
              gaps={gaps}
              onOpenReport={() => setIsReportOpen(true)}
            />
          </div>

          <aside aria-label="Tu coincidencia y siguientes pasos" className="mt-6 space-y-4 lg:sticky lg:top-6 lg:mt-0">
            <div className="rounded-3xl border border-linea bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6A8A]">Tu coincidencia</p>
              <p className="mt-1 text-4xl font-extrabold tracking-tight text-marca" style={{ fontFamily: 'var(--font-display), sans-serif' }}>
                {vacante.coincidencia.porcentaje} %
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-pizarra">
                {openGapsCount > 0
                  ? `Te ${openGapsCount === 1 ? 'falta 1 habilidad' : `faltan ${openGapsCount} habilidades`}. Ciérralas con un curso corto para subir tu coincidencia.`
                  : 'No tienes brechas abiertas para esta vacante.'}
              </p>

              <div className="mt-4 space-y-2.5">
                {openGapsCount > 0 ? (
                  <Link
                    href={cursoHref}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-marca px-4 text-center text-sm font-semibold text-white transition hover:bg-marca-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
                  >
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    {cursoSugerido ? 'Tomar el curso sugerido' : 'Ver cursos'}
                  </Link>
                ) : null}
                <Link
                  href={cvHref}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-marca bg-white px-4 py-2 text-center text-sm font-semibold text-marca transition hover:bg-tinte focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  Generar CV para esta vacante
                </Link>
              </div>
            </div>

            {gaps.length > 0 ? (
              <div className="rounded-xl border border-[#D99B52] bg-[#FEF6EB] p-4 text-xs leading-relaxed text-tinta">
                <strong className="font-bold">Calculado automáticamente.</strong> Si una brecha no es correcta (por ejemplo, sí tienes esa habilidad), usa «Reportar» en «Lo que te falta».
              </div>
            ) : null}
          </aside>
        </div>
      </div>

      <ReportarGapDrawer
        isOpen={isReportOpen}
        gaps={gaps}
        onClose={() => setIsReportOpen(false)}
        onSubmitReport={handleSubmitReport}
      />
    </div>
  );
}

/** Esqueleto con la forma del detalle, mientras carga. */
export function VacanteDetalleEsqueleto() {
  return (
    <div aria-busy="true" className="mx-auto w-full max-w-6xl py-2 lg:py-4">
      <span className="sr-only" role="status">Cargando la vacante…</span>
      <div aria-hidden="true" className="lg:grid lg:grid-cols-[1fr_300px] lg:items-start lg:gap-6">
        <div className="space-y-6">
          <div className="rounded-3xl border border-linea bg-white p-6">
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <div className="esqueleto h-3.5 w-32 rounded-full" />
                <div className="esqueleto mt-3 h-6 w-3/4 rounded-lg" />
              </div>
              <div className="esqueleto h-16 w-16 rounded-full" />
            </div>
            <div className="mt-4 flex gap-1.5">
              <div className="esqueleto h-6 w-20 rounded-full" />
              <div className="esqueleto h-6 w-24 rounded-full" />
            </div>
            <div className="esqueleto mt-4 h-3.5 w-2/3 rounded-full" />
            <div className="mt-5 space-y-2">
              <div className="esqueleto h-3.5 w-full rounded-full" />
              <div className="esqueleto h-3.5 w-11/12 rounded-full" />
              <div className="esqueleto h-3.5 w-3/5 rounded-full" />
            </div>
            <div className="esqueleto mt-6 h-11 w-52 rounded-xl" />
          </div>
          <div>
            <div className="esqueleto h-5 w-40 rounded-full" />
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-xl border border-linea bg-white p-4">
                  <div className="esqueleto h-4 w-2/3 rounded-full" />
                  <div className="esqueleto mt-2.5 h-3 w-full rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 rounded-3xl border border-linea bg-white p-5 lg:mt-0">
          <div className="esqueleto h-3 w-28 rounded-full" />
          <div className="esqueleto mt-3 h-9 w-24 rounded-lg" />
          <div className="esqueleto mt-3 h-3 w-full rounded-full" />
          <div className="esqueleto mt-5 h-11 w-full rounded-xl" />
          <div className="esqueleto mt-2.5 h-11 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
