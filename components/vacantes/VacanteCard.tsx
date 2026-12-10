import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { CircularMatchBadge } from './CircularMatchBadge';
import {
  MODALIDAD_LABELS,
  TIPO_VACANTE_LABELS,
  type VacanteConCoincidencia,
} from './data/types';

interface VacanteCardProps {
  vacante: VacanteConCoincidencia;
}

export function VacanteCard({ vacante }: VacanteCardProps) {
  const ubicacionTexto =
    vacante.modalidad === 'remoto' ? 'Remoto' : vacante.ciudad;
  const esDirecta = vacante.fuente.tipo === 'directa';

  return (
    <article className="relative rounded-2xl border border-linea bg-white p-5 transition hover:border-marca/40 hover:shadow-xs">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold leading-snug text-tinta sm:text-[17px]">
            <Link
              href={`/vacantes/${vacante.id}`}
              className="focus:outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-marca focus-visible:after:ring-offset-2"
            >
              {vacante.titulo}
            </Link>
          </h2>
          <p className="mt-1 text-sm text-pizarra">
            {vacante.empresa.nombre} · {ubicacionTexto}
          </p>

          <div className="mt-3.5 flex flex-wrap gap-2">
            <span className="inline-flex items-center rounded-full bg-tinte px-3 py-1 text-xs font-semibold text-marca">
              {MODALIDAD_LABELS[vacante.modalidad]}
            </span>
            <span className="inline-flex items-center rounded-full bg-tinte px-3 py-1 text-xs font-semibold text-marca">
              {TIPO_VACANTE_LABELS[vacante.tipo]}
            </span>
          </div>

          <div className="mt-3">
            {esDirecta ? (
              <span className="text-xs font-semibold text-marca">
                Publicada en {vacante.fuente.nombre}
              </span>
            ) : (
              <a
                href={vacante.enlace_aplicar}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-10 inline-flex items-center gap-1 rounded text-xs font-semibold text-marca underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
              >
                <span>Fuente: {vacante.fuente.nombre}</span>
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
