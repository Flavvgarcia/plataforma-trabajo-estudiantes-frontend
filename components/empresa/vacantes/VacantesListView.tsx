'use client';

import Link from 'next/link';
import { useEffect, useId, useMemo, useState } from 'react';
import { FilasEsqueleto } from '@/components/ui/FilasEsqueleto';
import { listarEmpresaVacantes } from './empresaVacantesService';
import {
  ESTADO_META,
  formatUbicacionCorta,
  formatVacanteDate,
  TIPO_LABELS,
  type EmpresaVacante,
  type EstadoVacante,
} from './modelo';

type StatusFilter = 'todas' | EstadoVacante;

const FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'vigente', label: 'Activas' },
  { value: 'pausada', label: 'Pausadas' },
  { value: 'vencida', label: 'Vencidas' },
  { value: 'retirada', label: 'Retiradas' },
];

const PAGE_SIZE = 6;

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function VacantesListView() {
  const [vacantes, setVacantes] = useState<EmpresaVacante[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todas');
  const [page, setPage] = useState(1);
  const searchId = useId();

  useEffect(() => {
    let active = true;
    listarEmpresaVacantes()
      .then((data) => {
        if (active) setVacantes(data);
      })
      .catch((e: unknown) => {
        if (active) setError(e instanceof Error ? e.message : 'No se pudieron cargar tus vacantes.');
      })
      .finally(() => {
        if (active) setCargando(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = normalize(query);
    return vacantes.filter((v) => {
      if (statusFilter !== 'todas' && v.estado !== statusFilter) return false;
      if (q) {
        const haystack = normalize(`${v.titulo} ${v.ciudad} ${v.estadoMx} ${TIPO_LABELS[v.tipo]}`);
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [vacantes, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);
  const rangeStart = filtered.length === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + PAGE_SIZE, filtered.length);

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-tinta [font-family:var(--font-talented-grotesk),Arial,sans-serif] sm:text-3xl">
            Vacantes
          </h1>
          <p className="mt-1 text-sm text-pizarra">
            Administra las ofertas de tu empresa
          </p>
        </div>

        <Link
          href="/empresa/vacantes/nueva"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-marca px-5 text-sm font-semibold text-white transition hover:bg-marca-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
        >
          Publicar vacante
        </Link>
      </header>

      <search
        aria-label="Buscar y filtrar vacantes de la empresa"
        className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center"
      >
        <div className="w-full lg:max-w-[280px]">
          <label htmlFor={searchId} className="sr-only">
            Buscar vacante
          </label>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar vacante"
            className="min-h-11 w-full rounded-full border border-[#C7C5DF] bg-white px-4 text-sm text-tinta placeholder:text-[#6B6A8A] focus-visible:border-marca focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
          />
        </div>

        <div
          role="group"
          aria-label="Filtrar por estado"
          className="flex flex-wrap items-center gap-2"
        >
          {FILTER_OPTIONS.map(({ value, label }) => {
            const active = statusFilter === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStatusFilter(value);
                  setPage(1);
                }}
                className={`min-h-10 rounded-xl px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca ${
                  active
                    ? 'bg-marca text-white'
                    : 'border border-marca bg-white text-marca hover:bg-tinte'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </search>

      <section
        aria-label="Listado de vacantes"
        className="mt-5 overflow-hidden rounded-2xl border border-linea bg-white"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-linea text-xs font-semibold text-pizarra">
                <th scope="col" className="px-5 py-3.5">
                  Vacante
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Estado
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Tipo
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Publicada
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Vence
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEBF6] text-sm" aria-busy={cargando}>
              {cargando ? (
                <FilasEsqueleto anchos={["w-44", "w-16", "w-20", "w-14", "w-14", "w-24"]} filas={4} />
              ) : pageItems.length > 0 ? (
                pageItems.map((vacante) => {
                  const estado = ESTADO_META[vacante.estado];
                  return (
                    <tr
                      key={vacante.id}
                      className="transition-colors hover:bg-[#FAF9FE]"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/empresa/vacantes/${vacante.id}`}
                          className="font-bold text-tinta hover:text-marca focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
                        >
                          {vacante.titulo}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#6B6A8A]">
                          {formatUbicacionCorta(vacante)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${estado.className}`}
                        >
                          {estado.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-tinta">
                        {TIPO_LABELS[vacante.tipo]}
                      </td>
                      <td className="px-4 py-3.5 text-tinta">
                        {formatVacanteDate(vacante.publicadaEn.slice(0, 10))}
                      </td>
                      <td className="px-4 py-3.5 text-tinta">
                        {formatVacanteDate(vacante.venceEn)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/empresa/vacantes/${vacante.id}`}
                            className="inline-flex min-h-9 items-center justify-center rounded-xl border border-marca bg-white px-3.5 text-xs font-semibold text-marca transition hover:bg-tinte focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
                          >
                            Ver
                          </Link>
                          <Link
                            href={`/empresa/vacantes/${vacante.id}/editar`}
                            className="inline-flex min-h-9 items-center justify-center rounded-xl border border-marca bg-white px-3.5 text-xs font-semibold text-marca transition hover:bg-tinte focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
                          >
                            Editar
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-pizarra"
                  >
                    {error
                        ? error
                        : vacantes.length === 0
                          ? 'Aún no has publicado vacantes. Usa «Publicar vacante» para crear la primera.'
                          : 'No hay vacantes que coincidan con tu búsqueda.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEBF6] px-5 py-3.5 text-xs text-pizarra">
          <p role="status" aria-live="polite">
            {cargando
              ? <span className="esqueleto inline-block h-3 w-28 rounded-full align-middle" aria-label="Cargando vacantes" />
              : filtered.length === 0
              ? 'Mostrando 0 de 0'
              : `Mostrando ${rangeStart}–${rangeEnd} de ${filtered.length}`}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-9 rounded-xl border border-[#C7C5DF] bg-white px-4 text-xs font-semibold text-tinta transition hover:bg-fondo disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-9 rounded-xl border border-marca bg-white px-4 text-xs font-semibold text-marca transition hover:bg-tinte disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
            >
              Siguiente
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
