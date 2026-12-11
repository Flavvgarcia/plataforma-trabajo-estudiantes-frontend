"use client";

import { useEffect, useState } from "react";
import CalificacionGeneral from "./CalificacionGeneral";
import ResenasEmpresaLista from "./ResenasEmpresaLista";
import {
  ApiError,
  POR_PAGINA,
  cargarResenas,
  listarMasResenas,
  reportarResena,
  type DatosResenas,
} from "./resenasService";
import type { CategoriaReporte, ResenaEmpresa } from "./types";
import { Loader2 } from "lucide-react";
import { ResenaEsqueleto } from "@/app/empresas/components/Esqueletos";

function mensajeError(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 401) return "Tu sesión no es válida o expiró. Inicia sesión de nuevo.";
    if (error.status === 403) return `No tienes acceso: ${error.message}`;
    return error.message;
  }
  return "Ocurrió un error inesperado.";
}

interface Estado {
  recarga: number;
  datos: DatosResenas | null;
  error: string;
}

export default function ResenasEmpresaView() {
  const [recargas, setRecargas] = useState(0);
  const [estado, setEstado] = useState<Estado>({ recarga: -1, datos: null, error: "" });
  const [masResenas, setMasResenas] = useState<ResenaEmpresa[]>([]);
  const [pagina, setPagina] = useState(1);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    const control = new AbortController();
    cargarResenas(control.signal)
      .then((datos) => {
        setEstado({ recarga: recargas, datos, error: "" });
        setMasResenas([]);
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
  const resenas = datos ? [...datos.resenas, ...masResenas] : [];
  const hayMas = Boolean(datos) && resenas.length < (datos?.totalResenas ?? 0);

  const verMas = async () => {
    if (!datos) return;
    setCargandoMas(true);
    try {
      const siguiente = pagina + 1;
      const lote = await listarMasResenas(datos.empresa.id, siguiente);
      setMasResenas((prev) => [...prev, ...lote]);
      setPagina(siguiente);
    } catch (error) {
      setAviso(`No se pudieron cargar más reseñas: ${mensajeError(error)}`);
    } finally {
      setCargandoMas(false);
    }
  };

  // Si falla, el error se lanza para que el modal lo muestre y siga abierto.
  const reportar = async (resena: ResenaEmpresa, categoria: CategoriaReporte, detalle: string) => {
    if (!datos) return;
    try {
      await reportarResena(resena.id, categoria, detalle);
    } catch (error) {
      throw new Error(`No se pudo enviar el reporte: ${mensajeError(error)}`);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      <h1 className="text-[24px] font-bold tracking-tight text-tinta sm:text-[28px]">Reseñas</h1>
      <p className="mt-1 text-[14px] text-pizarra">Lo que dicen los estudiantes de tu empresa.</p>

      <p
        role="status"
        aria-live="polite"
        className={aviso ? "mt-4 rounded-xl bg-tinte px-4 py-2 text-[14px] text-marca" : "sr-only"}
      >
        {aviso}
      </p>

      {cargando && !datos && (
        <div aria-busy="true" className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
          <span className="sr-only" role="status">Cargando reseñas…</span>
          <div aria-hidden="true" className="rounded-3xl border border-linea bg-white p-6">
            <div className="flex justify-between">
              <div className="esqueleto h-4 w-36 rounded-full" />
              <div className="esqueleto h-5 w-40 rounded-full" />
            </div>
            <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i}>
                  <div className="esqueleto h-3 w-28 rounded-full" />
                  <div className="esqueleto mt-2 h-1.5 w-full rounded-full" />
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <ResenaEsqueleto />
            <ResenaEsqueleto />
          </div>
        </div>
      )}

      {!cargando && estado.error && (
        <div
          role="alert"
          className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FDECEC] px-4 py-3 text-[14px] text-[#B42318]"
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

      {datos && (
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
          <div className="lg:sticky lg:top-6">
            <CalificacionGeneral empresa={datos.empresa} />
          </div>

          <div className="flex flex-col gap-3">
            <ResenasEmpresaLista
              key={estado.recarga}
              resenas={resenas}
              reportadasIniciales={datos.reportadas}
              onReportar={reportar}
              onAviso={setAviso}
            />
            {cargandoMas ? <ResenaEsqueleto /> : null}
            {hayMas && (
              <button
                type="button"
                onClick={verMas}
                disabled={cargandoMas}
                className="inline-flex min-h-11 items-center justify-center gap-2 self-center rounded-xl border-2 border-marca px-5 text-sm font-bold text-marca hover:bg-tinte disabled:opacity-50"
              >
                {cargandoMas ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
                {cargandoMas ? "Cargando…" : `Ver más reseñas (${POR_PAGINA} más)`}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
