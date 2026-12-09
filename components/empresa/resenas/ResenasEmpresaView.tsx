"use client";

import { useEffect, useState } from "react";
import FuenteExternaCard from "@/app/empresas/components/FuenteExternaCard";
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
  const hayMas = datos?.origen === "api" && resenas.length < datos.totalResenas;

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
      await reportarResena(resena.id, categoria, detalle, datos.origen);
    } catch (error) {
      throw new Error(`No se pudo enviar el reporte: ${mensajeError(error)}`);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
        Reseñas
      </h1>
      <p className="mt-2 text-[15px] text-[#4A4A68]">
        Lo que dicen los estudiantes de tu empresa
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
          Cargando reseñas…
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

      {datos && (
        <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <CalificacionGeneral empresa={datos.empresa} />
            {datos.fuenteExterna && <FuenteExternaCard fuente={datos.fuenteExterna} />}
          </div>

          <div className="flex flex-col gap-5">
            <ResenasEmpresaLista
              key={`${datos.origen}-${estado.recarga}`}
              resenas={resenas}
              nombreEmpresa={datos.empresa.nombre}
              reportadasIniciales={datos.reportadas}
              onReportar={reportar}
              onAviso={setAviso}
            />
            {hayMas && (
              <button
                type="button"
                onClick={verMas}
                disabled={cargandoMas}
                className="inline-flex min-h-11 items-center justify-center self-center rounded-xl border-2 border-[#3730A3] px-5 text-sm font-bold text-[#3730A3] hover:bg-[#EEEDFC] disabled:opacity-50"
              >
                {cargandoMas ? "Cargando…" : `Ver más reseñas (${POR_PAGINA} más)`}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
