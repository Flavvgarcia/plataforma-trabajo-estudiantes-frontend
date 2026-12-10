'use client';

import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { VacanteCard } from './VacanteCard';
import { fetchVacantes, type FiltrosVacantes } from './data/vacantesService';
import {
  DesktopVacanteFilters,
  MobileVacanteFilters,
  type VacanteFilterState,
} from './VacanteFilters';
import type { VacanteConCoincidencia } from './data/types';

const INITIAL_FILTERS: VacanteFilterState = {
  ubicacion: '',
  modalidades: [],
  tipo: 'todos',
};

/** Espera a que el usuario deje de escribir antes de consultar al backend. */
function useDiferido<T>(valor: T, ms = 400): T {
  const [diferido, setDiferido] = useState(valor);
  useEffect(() => {
    const t = window.setTimeout(() => setDiferido(valor), ms);
    return () => window.clearTimeout(t);
  }, [valor, ms]);
  return diferido;
}

export function VacantesListClient() {
  const [vacantes, setVacantes] = useState<VacanteConCoincidencia[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [loading, setLoading] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<VacanteFilterState>(INITIAL_FILTERS);
  const [intento, setIntento] = useState(0);
  const searchInputId = useId();

  const queryDiferida = useDiferido(query);
  const ubicacionDiferida = useDiferido(filters.ubicacion);
  const modalidad = filters.modalidades[0];
  const tipo = filters.tipo === 'todos' ? undefined : filters.tipo;

  const filtros = useMemo<FiltrosVacantes>(
    () => ({ q: queryDiferida, ubicacion: ubicacionDiferida, modalidad, tipo }),
    [queryDiferida, ubicacionDiferida, modalidad, tipo]
  );

  useEffect(() => {
    const control = new AbortController();
    fetchVacantes(filtros, 1, control.signal)
      .then((data) => {
        setVacantes(data.vacantes);
        setTotal(data.total);
        setPagina(1);
        setError(null);
      })
      .catch((e: unknown) => {
        if (control.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'No se pudieron cargar las vacantes.');
      })
      .finally(() => {
        if (!control.signal.aborted) setLoading(false);
      });
    return () => control.abort();
  }, [filtros, intento]);

  const cargarMas = useCallback(async () => {
    setCargandoMas(true);
    try {
      const data = await fetchVacantes(filtros, pagina + 1);
      setVacantes((prev) => [...prev, ...data.vacantes]);
      setTotal(data.total);
      setPagina(data.pagina);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar más vacantes.');
    } finally {
      setCargandoMas(false);
    }
  }, [filtros, pagina]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    filters.ubicacion.trim().length > 0 ||
    filters.modalidades.length > 0 ||
    filters.tipo !== 'todos';

  const resetAll = () => {
    setQuery('');
    setFilters(INITIAL_FILTERS);
  };

  const filteredVacantes = vacantes;
  const hayMas = vacantes.length < total;

  return (
    <div className="min-h-screen bg-[#F7F6FC] text-[#12122B]">
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="mb-6">
          <h1
            className="text-2xl font-bold tracking-tight text-[#12122B] sm:text-3xl"
            style={{
              fontFamily:
                'var(--font-talented-grotesk), "Space Grotesk", sans-serif',
            }}
          >
            Vacantes
          </h1>
        </header>

        <search aria-label="Buscar y filtrar vacantes">
          <div className="lg:grid lg:grid-cols-[260px_1fr] lg:items-start lg:gap-6">
            <DesktopVacanteFilters
              filters={filters}
              onChange={setFilters}
              onReset={resetAll}
              hasActiveFilters={hasActiveFilters}
            />

            <div className="space-y-4">
              <div>
                <label htmlFor={searchInputId} className="sr-only">
                  Buscar vacantes por palabra clave
                </label>
                <input
                  id={searchInputId}
                  name="q"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar por palabra clave"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="search"
                  className="min-h-12 w-full rounded-full border border-[#E4E3F1] bg-white px-5 text-base text-[#12122B] placeholder:text-[#6B6A8A] focus-visible:border-[#3730A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
                />
              </div>

              <MobileVacanteFilters
                filters={filters}
                onChange={setFilters}
                onReset={resetAll}
                hasActiveFilters={hasActiveFilters}
              />

              <p role="status" aria-live="polite" className="sr-only">
                {total === 1
                  ? 'Se encontró 1 vacante'
                  : `Se encontraron ${total} vacantes`}
              </p>

              {error ? (
                <div role="alert" className="rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-5 text-sm text-[#7A271A]">
                  <p className="font-semibold">{error}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setLoading(true);
                      setIntento((n) => n + 1);
                    }}
                    className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-[#3730A3] px-4 font-semibold text-white hover:bg-[#2E2785]"
                  >
                    Reintentar
                  </button>
                </div>
              ) : loading ? (
                <div className="space-y-3.5" aria-busy="true">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-36 animate-pulse rounded-2xl border border-[#E4E3F1] bg-white p-5"
                    />
                  ))}
                </div>
              ) : filteredVacantes.length > 0 ? (
                <div className="space-y-3.5">
                  {filteredVacantes.map((vacante) => (
                    <VacanteCard key={vacante.id} vacante={vacante} />
                  ))}
                  <p className="pt-1 text-center text-xs text-[#4A4A68]">
                    Mostrando {vacantes.length} de {total} vacantes
                  </p>
                  {hayMas ? (
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={cargarMas}
                        disabled={cargandoMas}
                        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#3730A3] bg-white px-5 text-sm font-semibold text-[#3730A3] hover:bg-[#EEEDFC] disabled:opacity-60"
                      >
                        {cargandoMas ? 'Cargando…' : 'Cargar más vacantes'}
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="rounded-2xl border border-[#E4E3F1] bg-white p-8 text-center">
                  <p className="text-base font-semibold text-[#12122B]">
                    No encontramos vacantes con esos filtros
                  </p>
                  <p className="mt-1 text-sm text-[#4A4A68]">
                    Prueba limpiando los filtros o buscando otra palabra clave.
                  </p>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#3730A3] px-5 text-sm font-semibold text-white hover:bg-[#2E2785] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
                  >
                    Limpiar filtros
                  </button>
                </div>
              )}
            </div>
          </div>
        </search>
      </main>
    </div>
  );
}
