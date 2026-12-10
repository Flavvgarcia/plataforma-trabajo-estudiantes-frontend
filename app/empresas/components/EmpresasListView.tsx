"use client";

import { Loader2, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AclaracionesPendientes from "./AclaracionesPendientes";
import EmpresaCard from "./EmpresaCard";
import { EmpresaCardEsqueleto } from "./Esqueletos";
import {
  POR_PAGINA_EMPRESAS,
  listarEmpresas,
  mensajeError,
  opcionesEmpresa,
  type FiltrosEmpresas,
  type PaginaEmpresas,
} from "../data/empresasService";
import type { EmpresaVista, OpcionEmpresa } from "../data/types";

const campo =
  "min-h-11 rounded-xl border border-[#C7C5DF] bg-white px-3 text-sm text-tinta focus-visible:border-marca focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca";

interface Estado {
  /** Filtros y recarga con los que se obtuvieron estos datos. */
  clave: string;
  datos: PaginaEmpresas | null;
  error: string;
}

export default function EmpresasListView() {
  const [recargas, setRecargas] = useState(0);
  const [estado, setEstado] = useState<Estado>({ clave: "", datos: null, error: "" });
  const [mas, setMas] = useState<EmpresaVista[]>([]);
  const [pagina, setPagina] = useState(1);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [aviso, setAviso] = useState("");
  const [q, setQ] = useState("");
  const [qDiferida, setQDiferida] = useState("");
  const [sector, setSector] = useState("");
  const [tamano, setTamano] = useState("");
  const [conVacantes, setConVacantes] = useState(false);
  const [opciones, setOpciones] = useState<{ sectores: OpcionEmpresa[]; tamanos: OpcionEmpresa[] }>({
    sectores: [],
    tamanos: [],
  });

  useEffect(() => {
    opcionesEmpresa()
      .then(setOpciones)
      .catch(() => {
        // Sin opciones, los filtros de sector y tamaño se ocultan.
      });
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => setQDiferida(q), 400);
    return () => window.clearTimeout(t);
  }, [q]);

  const filtros = useMemo<FiltrosEmpresas>(
    () => ({ q: qDiferida, sector, tamano, conVacantes }),
    [qDiferida, sector, tamano, conVacantes],
  );

  const clave = `${JSON.stringify(filtros)}#${recargas}`;

  useEffect(() => {
    const control = new AbortController();
    listarEmpresas(1, filtros, control.signal)
      .then((datos) => {
        setEstado({ clave, datos, error: "" });
        setMas([]);
        setPagina(1);
      })
      .catch((error: unknown) => {
        if (control.signal.aborted) return;
        setEstado({ clave, datos: null, error: mensajeError(error) });
      });
    return () => control.abort();
  }, [clave, filtros]);

  const cargando = estado.clave !== clave;
  const escribiendo = q !== qDiferida;
  const datos = estado.datos;
  const empresas = datos ? [...datos.empresas, ...mas] : [];
  const hayMas = Boolean(datos) && empresas.length < (datos?.total ?? 0);
  const hayFiltros = Boolean(q.trim() || sector || tamano || conVacantes);

  const verMas = async () => {
    setCargandoMas(true);
    try {
      const siguiente = pagina + 1;
      const lote = await listarEmpresas(siguiente, filtros);
      setMas((prev) => [...prev, ...lote.empresas]);
      setPagina(siguiente);
    } catch (error) {
      setAviso(`No se pudieron cargar más empresas: ${mensajeError(error)}`);
    } finally {
      setCargandoMas(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl py-2 lg:py-4">
      <h1 className="text-[24px]! font-bold tracking-tight text-tinta sm:text-[28px]!">Empresas</h1>
      <p className="mt-1 text-[14px] text-pizarra">
        Consulta las reseñas de empresas y comparte tu experiencia.
      </p>

      <AclaracionesPendientes />

      <search aria-label="Filtrar empresas" className="mt-6 flex flex-wrap items-end gap-3">
        <label className="flex min-w-56 flex-1 flex-col gap-1 text-xs font-bold text-tinta">
          Buscar
          <span className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pizarra" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nombre de la empresa"
              className={`${campo} w-full pl-9 pr-9`}
            />
            {escribiendo || (cargando && datos) ? (
              <Loader2 aria-hidden="true" className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-marca" />
            ) : null}
          </span>
        </label>
        {opciones.sectores.length > 0 && (
          <label className="flex flex-col gap-1 text-xs font-bold text-tinta">
            Sector
            <select value={sector} onChange={(e) => setSector(e.target.value)} className={campo}>
              <option value="">Todos</option>
              {opciones.sectores.map((o) => (
                <option key={o.valor} value={o.valor}>
                  {o.etiqueta}
                </option>
              ))}
            </select>
          </label>
        )}
        {opciones.tamanos.length > 0 && (
          <label className="flex flex-col gap-1 text-xs font-bold text-tinta">
            Tamaño
            <select value={tamano} onChange={(e) => setTamano(e.target.value)} className={campo}>
              <option value="">Todos</option>
              {opciones.tamanos.map((o) => (
                <option key={o.valor} value={o.valor}>
                  {o.etiqueta}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-tinta">
          <input
            type="checkbox"
            checked={conVacantes}
            onChange={(e) => setConVacantes(e.target.checked)}
            className="size-4 accent-marca"
          />
          Con vacantes vigentes
        </label>
        {hayFiltros && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setSector("");
              setTamano("");
              setConVacantes(false);
            }}
            className="min-h-11 rounded-xl px-3 text-sm font-semibold text-marca hover:underline"
          >
            Limpiar
          </button>
        )}
      </search>

      <p
        role="status"
        aria-live="polite"
        className={aviso ? "mt-4 rounded-xl bg-tinte px-4 py-2 text-[14px] text-marca" : "sr-only"}
      >
        {aviso}
      </p>

      <p className="mt-5 min-h-5 px-1 text-[13px] text-pizarra" aria-live="polite">
        {cargando || escribiendo ? (
          <span className="sr-only">Buscando empresas…</span>
        ) : datos ? (
          <>
            <strong className="text-tinta">{datos.total}</strong> {datos.total === 1 ? "empresa" : "empresas"}
          </>
        ) : null}
      </p>

      {cargando && (
        <div aria-busy="true" className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <EmpresaCardEsqueleto key={i} />
          ))}
        </div>
      )}

      {!cargando && estado.error && (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FDECEC] px-4 py-3 text-[14px] text-[#B42318]"
        >
          <span>{estado.error}</span>
          <button
            type="button"
            onClick={() => setRecargas((n) => n + 1)}
            className="rounded-lg border-2 border-[#B42318] px-3 py-1 font-semibold hover:bg-white"
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && datos && empresas.length === 0 && (
        <p className="mt-3 rounded-2xl border border-linea bg-white p-6 text-[15px] text-pizarra">
          {hayFiltros ? "No hay empresas con esos filtros." : "Todavía no hay empresas registradas."}
        </p>
      )}

      {!cargando && empresas.length > 0 && (
        <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {empresas.map((empresa) => (
            <EmpresaCard key={empresa.id} empresa={empresa} />
          ))}
          {cargandoMas ? [0, 1, 2].map((i) => <EmpresaCardEsqueleto key={`mas-${i}`} />) : null}
        </div>
      )}

      {!cargando && hayMas && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={verMas}
            disabled={cargandoMas}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-marca px-5 text-sm font-bold text-marca hover:bg-tinte disabled:opacity-50"
          >
            {cargandoMas ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
            {cargandoMas ? "Cargando…" : `Ver más empresas (${POR_PAGINA_EMPRESAS} más)`}
          </button>
        </div>
      )}
    </div>
  );
}
