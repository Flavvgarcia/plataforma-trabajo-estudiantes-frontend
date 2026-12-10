'use client';

import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { VacanteCard, VacanteCardEsqueleto } from './VacanteCard';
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
  // Clave de los filtros que ya tienen resultados; si no coincide con la actual, se está buscando.
  const [claveCargada, setClaveCargada] = useState<string | null>(null);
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

  const clave = `${JSON.stringify(filtros)}#${intento}`;
  const loading = claveCargada !== clave;
  const escribiendo = query !== queryDiferida || filters.ubicacion !== ubicacionDiferida;

  useEffect(() => {
    const control = new AbortController();
    fetchVacantes(filtros, 1, control.signal)
      .then((data) => {
        setVacantes(data.vacantes);
        setTotal(data.total);
        setPagina(1);
        setError(null);
        setClaveCargada(clave);
      })
      .catch((e: unknown) => {
        if (control.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'No se pudieron cargar las vacantes.');
        setClaveCargada(clave);
      });
    return () => control.abort();
  }, [filtros, clave]);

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
    <div className="text-tinta">
      <div className="mx-auto w-full max-w-6xl py-2 lg:py-4">
        <header className="mb-5">
          <h1 className="text-[24px]! font-bold tracking-tight sm:text-[28px]!">Vacantes</h1>
          <p className="mt-1 text-[14px] text-pizarra">Ordenadas por qué tanto coinciden con tu perfil.</p>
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
              <div className="relative">
                <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-pizarra" />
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
                  className="min-h-12 w-full rounded-full border border-linea bg-white pl-11 pr-11 text-base text-tinta placeholder:text-[#6B6A8A] focus-visible:border-marca focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
                />
                {escribiendo || (loading && claveCargada !== null) ? (
                  <Loader2 aria-hidden="true" className="absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 animate-spin text-marca" />
                ) : null}
              </div>

              <MobileVacanteFilters
                filters={filters}
                onChange={setFilters}
                onReset={resetAll}
                hasActiveFilters={hasActiveFilters}
              />

              <p role="status" aria-live="polite" className="min-h-5 px-1 text-[13px] text-pizarra">
                {loading || escribiendo ? (
                  <span className="sr-only">Buscando vacantes…</span>
                ) : error ? null : (
                  <>
                    <strong className="text-tinta">{total}</strong> {total === 1 ? 'vacante encontrada' : 'vacantes encontradas'}
                  </>
                )}
              </p>

              {error ? (
                <div role="alert" className="rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-5 text-sm text-[#7A271A]">
                  <p className="font-semibold">{error}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setIntento((n) => n + 1);
                    }}
                    className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-marca px-4 font-semibold text-white hover:bg-marca-oscuro"
                  >
                    Reintentar
                  </button>
                </div>
              ) : loading ? (
                <div className="space-y-3.5" aria-busy="true">
                  {[0, 1, 2, 3].map((i) => (
                    <VacanteCardEsqueleto key={i} />
                  ))}
                </div>
              ) : filteredVacantes.length > 0 ? (
                <div className="space-y-3.5">
                  {filteredVacantes.map((vacante) => (
                    <VacanteCard key={vacante.id} vacante={vacante} />
                  ))}
                  {cargandoMas ? [0, 1].map((i) => <VacanteCardEsqueleto key={`mas-${i}`} />) : null}
                  <p className="pt-1 text-center text-xs text-pizarra">
                    Mostrando {vacantes.length} de {total} vacantes
                  </p>
                  {hayMas ? (
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={cargarMas}
                        disabled={cargandoMas}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-marca bg-white px-5 text-sm font-semibold text-marca hover:bg-tinte disabled:opacity-60"
                      >
                        {cargandoMas ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
                        {cargandoMas ? 'Cargando…' : 'Cargar más vacantes'}
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="rounded-2xl border border-linea bg-white p-8 text-center">
                  <p className="text-base font-semibold text-tinta">
                    No encontramos vacantes con esos filtros
                  </p>
                  <p className="mt-1 text-sm text-pizarra">
                    Prueba limpiando los filtros o buscando otra palabra clave.
                  </p>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-marca px-5 text-sm font-semibold text-white hover:bg-marca-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
                  >
                    Limpiar filtros
                  </button>
                </div>
              )}
            </div>
          </div>
        </search>
      </div>
    </div>
  );
}
