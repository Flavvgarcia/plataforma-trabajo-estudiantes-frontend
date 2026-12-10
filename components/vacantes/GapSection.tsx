import Link from 'next/link';
import { AlertCircle, Check } from 'lucide-react';
import type { GapItem, HabilidadCoincidente } from './data/types';

interface GapSectionProps {
  habilidadesCoincidentes: HabilidadCoincidente[];
  gaps: GapItem[];
  onOpenReport: () => void;
}

export function GapSection({
  habilidadesCoincidentes,
  gaps,
  onOpenReport,
}: GapSectionProps) {
  return (
    <div className="space-y-6">
      <section aria-labelledby="heading-coincides">
        <h2
          id="heading-coincides"
          className="text-[17px]! font-bold text-tinta"
        >
          Por qué coincides
        </h2>

        {habilidadesCoincidentes.length === 0 ? (
          <p className="mt-2 rounded-xl border border-dashed border-linea bg-white p-4 text-[13px] text-pizarra">
            Aún no tienes habilidades que pida esta vacante. Agrégalas en tu perfil o sube tu CV.
          </p>
        ) : null}
        <div className="mt-3 grid grid-cols-2 gap-3 empty:hidden sm:grid-cols-3">
          {habilidadesCoincidentes.map((hab) => (
            <div
              key={hab.habilidad_id}
              className="rounded-xl border border-[#52B788] bg-[#EFFAF3] p-4"
            >
              <div className="flex items-start gap-2">
                <Check
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                  strokeWidth={2.5}
                />
                <h3 className="text-sm! font-bold text-tinta [font-family:var(--font-body)]">
                  {hab.nombre}
                </h3>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-pizarra">
                {hab.evidencia}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="heading-falta">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="heading-falta"
            className="text-[17px]! font-bold text-tinta"
          >
            Lo que te falta
          </h2>

          {gaps.length > 0 ? (
          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex min-h-10 items-center justify-center rounded-full border border-marca bg-white px-4 text-xs font-semibold text-marca transition hover:bg-tinte focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca sm:text-sm"
          >
            <span className="sm:hidden">Reportar</span>
            <span className="hidden sm:inline">
              Reportar / Aportar evidencia
            </span>
          </button>
          ) : null}
        </div>

        {gaps.length > 0 ? (
          <p className="mt-1 text-xs text-pizarra sm:text-sm">
            La vacante lo pide, pero tu perfil aún no lo demuestra.
          </p>
        ) : null}

        {gaps.length === 0 ? (
          <p className="mt-2 rounded-xl border border-[#52B788] bg-[#EFFAF3] p-4 text-[13px] font-medium text-[#05603A]">
            No te falta ninguna habilidad de las que pide esta vacante.
          </p>
        ) : null}
        <div className="mt-3 grid grid-cols-1 gap-3 empty:hidden sm:grid-cols-3">
          {gaps.map((gap) => {
            const isDisputado = gap.estado === 'disputado';
            return (
              <div
                key={gap.id}
                className="rounded-xl border border-[#D99B52] bg-[#FEF6EB] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-1.5">
                    <AlertCircle
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                      strokeWidth={2.2}
                    />
                    <h3 className="text-sm! font-bold text-tinta [font-family:var(--font-body)]">
                      {gap.nombre}
                    </h3>
                  </div>
                  {isDisputado && (
                    <span className="shrink-0 rounded-full bg-tinte px-2 py-0.5 text-[11px] font-semibold text-marca">
                      En revisión
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-pizarra">
                  {gap.motivo_vacante}
                </p>
                {gap.cursos_sugeridos && gap.cursos_sugeridos.length > 0 ? (
                  <div className="mt-2.5 border-t border-[#F1D3AE] pt-2">
                    <p className="text-[11px] font-semibold text-[#7A4B00]">
                      Ciérrala con:
                    </p>
                    <ul className="mt-1 space-y-1">
                      {gap.cursos_sugeridos.map((curso) => (
                        <li key={curso.id_externo}>
                          <Link
                            href={`/mis-cursos?curso=${encodeURIComponent(curso.id_externo)}`}
                            className="text-xs font-semibold text-marca underline-offset-2 hover:underline"
                          >
                            {curso.titulo}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
