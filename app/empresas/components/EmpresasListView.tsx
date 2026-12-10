"use client";

import { useEffect, useMemo, useState } from "react";
import AclaracionesPendientes from "./AclaracionesPendientes";
import EmpresaCard from "./EmpresaCard";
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
  "min-h-11 rounded-xl border border-[#C7C5DF] bg-white px-3 text-sm text-[#12122B] focus-visible:border-[#3730A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]";

interface Estado {
  recarga: number;
  datos: PaginaEmpresas | null;
  error: string;
}

export default function EmpresasListView() {
  const [recargas, setRecargas] = useState(0);
  const [estado, setEstado] = useState<Estado>({ recarga: -1, datos: null, error: "" });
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

  useEffect(() => {
    const control = new AbortController();
    listarEmpresas(1, filtros, control.signal)
      .then((datos) => {
        setEstado({ recarga: recargas, datos, error: "" });
        setMas([]);
        setPagina(1);
      })
      .catch((error: unknown) => {
        if (control.signal.aborted) return;
        setEstado({ recarga: recargas, datos: null, error: mensajeError(error) });
      });
    return () => control.abort();
  }, [recargas, filtros]);

  const cargando = estado.recarga !== recargas || (!estado.datos && !estado.error);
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
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
      <h1 className="text-3xl font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
        Empresas
      </h1>
      <p className="mt-2 text-[15px] text-[#4A4A68]">
        Consulta las reseñas de empresas y comparte tu experiencia.
      </p>

      <AclaracionesPendientes />

      <search aria-label="Filtrar empresas" className="mt-6 flex flex-wrap items-end gap-3">
        <label className="flex min-w-56 flex-1 flex-col gap-1 text-xs font-bold text-[#12122B]">
          Buscar
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Nombre de la empresa"
            className={campo}
          />
        </label>
        {opciones.sectores.length > 0 && (
          <label className="flex flex-col gap-1 text-xs font-bold text-[#12122B]">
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
          <label className="flex flex-col gap-1 text-xs font-bold text-[#12122B]">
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
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-[#12122B]">
          <input
            type="checkbox"
            checked={conVacantes}
            onChange={(e) => setConVacantes(e.target.checked)}
            className="size-4 accent-[#3730A3]"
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
            className="min-h-11 rounded-xl px-3 text-sm font-semibold text-[#3730A3] hover:underline"
          >
            Limpiar
          </button>
        )}
      </search>

      <p
        role="status"
        aria-live="polite"
        className={aviso ? "mt-4 rounded-xl bg-[#EEEDFC] px-4 py-2 text-[14px] text-[#3730A3]" : "sr-only"}
      >
        {aviso}
      </p>

      {cargando && !datos && (
        <p className="mt-8 rounded-2xl border border-[#E4E3F1] bg-white p-6 text-[15px] text-[#4A4A68]" aria-busy>
          Cargando empresas…
        </p>
      )}

      {!cargando && estado.error && (
        <div
          role="alert"
          className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FDECEC] px-4 py-3 text-[14px] text-[#B42318]"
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

      {datos && empresas.length === 0 && (
        <p className="mt-8 rounded-2xl border border-[#E4E3F1] bg-white p-6 text-[15px] text-[#4A4A68]">
          {hayFiltros ? "No hay empresas con esos filtros." : "Todavía no hay empresas registradas."}
        </p>
      )}

      {empresas.length > 0 && (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {empresas.map((empresa) => (
            <EmpresaCard key={empresa.id} empresa={empresa} />
          ))}
        </div>
      )}

      {hayMas && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={verMas}
            disabled={cargandoMas}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[#3730A3] px-5 text-sm font-bold text-[#3730A3] hover:bg-[#EEEDFC] disabled:opacity-50"
          >
            {cargandoMas ? "Cargando…" : `Ver más empresas (${POR_PAGINA_EMPRESAS} más)`}
          </button>
        </div>
      )}
    </div>
  );
}
