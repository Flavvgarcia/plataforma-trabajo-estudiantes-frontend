import Link from 'next/link';
import { ArrowUpRight, Clock, MapPin } from 'lucide-react';
import { CircularMatchBadge } from './CircularMatchBadge';
import {
  MODALIDAD_LABELS,
  TIPO_VACANTE_LABELS,
  type VacanteConCoincidencia,
} from './data/types';

interface VacanteCardProps {
  vacante: VacanteConCoincidencia;
}

export function diasParaVencer(iso: string): number | null {
  const fin = new Date(iso).getTime();
  if (Number.isNaN(fin)) return null;
  return Math.ceil((fin - Date.now()) / 86_400_000);
}

export function VacanteCard({ vacante }: VacanteCardProps) {
  const lugar =
    vacante.modalidad === 'remoto'
      ? 'Remoto'
      : [vacante.ciudad, vacante.estado_mx].filter(Boolean).join(', ');
  const esDirecta = vacante.fuente.tipo === 'directa';
  const dias = diasParaVencer(vacante.vence_en);

  return (
    <article className="group relative rounded-2xl border border-linea bg-white p-5 transition hover:border-marca/40 hover:shadow-[0_8px_24px_rgba(18,18,43,0.06)]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-pizarra">{vacante.empresa.nombre}</p>
          <h2 className="mt-0.5 text-[16px]! font-bold leading-snug text-tinta [font-family:var(--font-body)] sm:text-[17px]!">
            <Link
              href={`/vacantes/${vacante.id}`}
              className="focus:outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-marca focus-visible:after:ring-offset-2"
            >
              {vacante.titulo}
            </Link>
          </h2>
          {vacante.resumen ? (
            <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-pizarra">{vacante.resumen}</p>
          ) : null}

          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-tinte px-2.5 py-1 text-xs font-semibold text-marca">
              {MODALIDAD_LABELS[vacante.modalidad]}
            </span>
            <span className="rounded-full bg-tinte px-2.5 py-1 text-xs font-semibold text-marca">
              {TIPO_VACANTE_LABELS[vacante.tipo]}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-pizarra">
            {lugar ? (
              <span className="inline-flex items-center gap-1">
                <MapPin size={14} aria-hidden="true" /> {lugar}
              </span>
            ) : null}
            {dias !== null && dias >= 0 ? (
              <span className={`inline-flex items-center gap-1 ${dias <= 5 ? 'font-semibold text-[#B54708]' : ''}`}>
                <Clock size={14} aria-hidden="true" />
                {dias === 0 ? 'Vence hoy' : `Vence en ${dias} ${dias === 1 ? 'día' : 'días'}`}
              </span>
            ) : null}
            {esDirecta ? (
              <span className="font-semibold text-marca">Publicada en {vacante.fuente.nombre}</span>
            ) : (
              <a
                href={vacante.enlace_aplicar}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-10 inline-flex items-center gap-1 rounded font-semibold text-marca underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
              >
                Fuente: {vacante.fuente.nombre}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <CircularMatchBadge porcentaje={vacante.coincidencia.porcentaje} />
      </div>
    </article>
  );
}

/** Esqueleto con la misma forma que la tarjeta, mientras carga. */
export function VacanteCardEsqueleto() {
  return (
    <div aria-hidden="true" className="rounded-2xl border border-linea bg-white p-5">
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <div className="esqueleto h-3 w-28 rounded-full" />
          <div className="esqueleto mt-2.5 h-4 w-3/5 rounded-full" />
          <div className="esqueleto mt-3 h-3 w-full rounded-full" />
          <div className="esqueleto mt-2 h-3 w-4/5 rounded-full" />
          <div className="mt-3.5 flex gap-1.5">
            <div className="esqueleto h-6 w-20 rounded-full" />
            <div className="esqueleto h-6 w-24 rounded-full" />
          </div>
          <div className="esqueleto mt-3.5 h-3 w-1/2 rounded-full" />
        </div>
        <div className="esqueleto h-14 w-14 shrink-0 rounded-full" />
      </div>
    </div>
  );
}
