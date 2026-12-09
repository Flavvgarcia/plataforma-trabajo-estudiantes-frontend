"use client";

import { useEffect, useState } from "react";
import EmpresaCard from "./EmpresaCard";
import { POR_PAGINA_EMPRESAS, listarEmpresas, mensajeError, type PaginaEmpresas } from "../data/empresasService";
import type { EmpresaVista } from "../data/types";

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

  useEffect(() => {
    const control = new AbortController();
    listarEmpresas(1, control.signal)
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
  }, [recargas]);

  const cargando = estado.recarga !== recargas;
  const datos = estado.datos;
  const empresas = datos ? [...datos.empresas, ...mas] : [];
  const hayMas = datos?.origen === "api" && empresas.length < datos.total;

  const verMas = async () => {
    setCargandoMas(true);
    try {
      const siguiente = pagina + 1;
      const lote = await listarEmpresas(siguiente);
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
        {datos?.origen === "demo" ? " · datos de ejemplo (la API aún no responde)" : ""}
      </p>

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
          Todavía no hay empresas registradas.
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
