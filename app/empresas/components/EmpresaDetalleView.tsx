"use client";

import { Check, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import ReportarResenaModal from "@/components/empresa/resenas/ReportarResenaModal";
import type { CategoriaReporte } from "@/components/empresa/resenas/types";
import EmpresaResumen from "./EmpresaResumen";
import { EmpresaDetalleEsqueleto, ResenaEsqueleto } from "./Esqueletos";
import NuevaResenaForm from "./NuevaResenaForm";
import ResenaCard from "./ResenaCard";
import VerificacionModal from "./VerificacionModal";
import {
  POR_PAGINA_RESENAS,
  borrarResena,
  listarMasResenas,
  mensajeError,
  obtenerDetalleEmpresa,
  reportarResena,
  type DetalleEmpresa,
} from "../data/empresasService";
import type { ResenaVista } from "../data/types";

interface Estado {
  recarga: number;
  /** undefined: aún no carga; null: la empresa no existe. */
  datos: DetalleEmpresa | null | undefined;
  error: string;
}

export default function EmpresaDetalleView({ id }: { id: string }) {
  const [recargas, setRecargas] = useState(0);
  const [estado, setEstado] = useState<Estado>({ recarga: -1, datos: undefined, error: "" });
  const [mas, setMas] = useState<ResenaVista[]>([]);
  const [pagina, setPagina] = useState(1);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [reportadas, setReportadas] = useState<Set<string>>(new Set());
  const [reportando, setReportando] = useState<ResenaVista | null>(null);
  const [aviso, setAviso] = useState("");
  const [editando, setEditando] = useState<ResenaVista | null>(null);
  const [borrando, setBorrando] = useState<ResenaVista | null>(null);

  useEffect(() => {
    const control = new AbortController();
    obtenerDetalleEmpresa(id, control.signal)
      .then((datos) => {
        setEstado({ recarga: recargas, datos, error: "" });
        setReportadas(new Set(datos?.reportadas ?? []));
        setMas([]);
        setPagina(1);
      })
      .catch((error: unknown) => {
        if (control.signal.aborted) return;
        setEstado({ recarga: recargas, datos: undefined, error: mensajeError(error) });
      });
    return () => control.abort();
  }, [id, recargas]);

  const cargando = estado.recarga !== recargas;
  const datos = estado.datos;
  const resenas = datos ? [...datos.resenas, ...mas] : [];
  const hayMas = Boolean(datos) && resenas.length < (datos?.totalResenas ?? 0);

  const verMas = async () => {
    if (!datos) return;
    setCargandoMas(true);
    try {
      const siguiente = pagina + 1;
      const lote = await listarMasResenas(datos.empresa.id, siguiente);
      setMas((prev) => [...prev, ...lote]);
      setPagina(siguiente);
    } catch (error) {
      setAviso(`No se pudieron cargar más reseñas: ${mensajeError(error)}`);
    } finally {
      setCargandoMas(false);
    }
  };

  // Si falla, el error se lanza para que el modal lo muestre y siga abierto.
  const confirmarReporte = async (categoria: CategoriaReporte, detalle: string) => {
    if (!datos || !reportando) return;
    try {
      await reportarResena(reportando.id, categoria, detalle);
    } catch (error) {
      throw new Error(`No se pudo enviar el reporte: ${mensajeError(error)}`);
    }
    setReportadas((prev) => new Set(prev).add(reportando.id));
    setReportando(null);
    setAviso("Reporte enviado. Un administrador lo revisará.");
  };

  const confirmarBorrado = async () => {
    if (!borrando) return;
    try {
      await borrarResena(borrando.id);
      setAviso("Tu reseña se borró.");
      setBorrando(null);
      setRecargas((n) => n + 1);
    } catch (error) {
      setAviso(`No se pudo borrar la reseña: ${mensajeError(error)}`);
      setBorrando(null);
    }
  };

  if (cargando && datos === undefined) return <EmpresaDetalleEsqueleto />;

  return (
    <div className="mx-auto w-full max-w-6xl py-2 lg:py-4">
      <p
        role="status"
        aria-live="polite"
        className={aviso ? "mb-5 rounded-xl bg-tinte px-4 py-2 text-[14px] text-marca" : "sr-only"}
      >
        {aviso}
      </p>

      {!cargando && estado.error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FDECEC] px-4 py-3 text-[14px] text-[#B42318]"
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

      {!cargando && datos === null && (
        <p className="rounded-2xl border border-linea bg-white p-6 text-[15px] text-pizarra">
          Esta empresa no existe o ya no está activa.
        </p>
      )}

      {datos && (
        <div className={`grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] ${cargando ? "opacity-60 transition-opacity" : ""}`}>
          <div className="flex flex-col gap-6">
            <EmpresaResumen empresa={datos.empresa} />
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-[18px]! font-bold text-tinta">
              Reseñas <span className="font-normal text-pizarra">({datos.totalResenas})</span>
            </h2>
            {datos.yaResenada ? (
              <p className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-tinte px-4 text-center text-[14px] font-bold text-marca">
                <Check size={17} aria-hidden="true" />
                Ya dejaste tu reseña de esta empresa
              </p>
            ) : (
              <VerificacionModal empresaId={datos.empresa.id} />
            )}
            {resenas.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-linea bg-white p-6 text-center text-[15px] text-pizarra">
                Aún no hay reseñas. Si pasaste por su proceso de selección o residencia, comparte tu experiencia.
              </p>
            ) : (
              resenas.map((resena) =>
                editando?.id === resena.id ? (
                  <NuevaResenaForm
                    key={resena.id}
                    empresa={datos.empresa}
                    editando={resena}
                    onCancelar={() => setEditando(null)}
                    onGuardada={() => {
                      setEditando(null);
                      setAviso("Tu reseña se actualizó.");
                      setRecargas((n) => n + 1);
                    }}
                  />
                ) : (
                  <div key={resena.id}>
                    <ResenaCard
                      resena={resena}
                      reportada={reportadas.has(resena.id)}
                      onReportar={() => setReportando(resena)}
                      onEditar={() => setEditando(resena)}
                      onBorrar={() => setBorrando(resena)}
                    />
                    {borrando?.id === resena.id && (
                      <div role="alertdialog" aria-labelledby="borrar-resena" className="mt-2 rounded-xl border border-[#B42318] bg-[#FEF2F2] p-3 text-sm">
                        <p id="borrar-resena" className="font-semibold text-[#7A271A]">
                          ¿Borrar tu reseña? No se puede deshacer.
                        </p>
                        <div className="mt-2 flex gap-2">
                          <button type="button" onClick={confirmarBorrado} className="rounded-lg bg-[#B42318] px-3 py-1.5 font-semibold text-white">
                            Sí, borrar
                          </button>
                          <button type="button" onClick={() => setBorrando(null)} className="rounded-lg border border-[#C7C5DF] bg-white px-3 py-1.5 font-semibold">
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ),
              )
            )}
            {cargandoMas ? <ResenaEsqueleto /> : null}
            {hayMas && (
              <button
                type="button"
                onClick={verMas}
                disabled={cargandoMas}
                className="inline-flex min-h-11 items-center justify-center gap-2 self-center rounded-xl border-2 border-marca px-5 text-sm font-bold text-marca hover:bg-tinte disabled:opacity-50"
              >
                {cargandoMas ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
                {cargandoMas ? "Cargando…" : `Ver más reseñas (${POR_PAGINA_RESENAS} más)`}
              </button>
            )}
          </div>
        </div>
      )}

      {reportando && (
        <ReportarResenaModal
          resena={reportando}
          onConfirmar={confirmarReporte}
          onCerrar={() => setReportando(null)}
        />
      )}
    </div>
  );
}
