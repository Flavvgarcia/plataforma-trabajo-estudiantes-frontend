"use client";

import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import ReportarResenaModal from "@/components/empresa/resenas/ReportarResenaModal";
import type { CategoriaReporte } from "@/components/empresa/resenas/types";
import EmpresaResumen from "./EmpresaResumen";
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

const volver =
  "inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-bold text-[#3730A3] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]";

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

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
      <Link href="/empresas" className={volver}>
        <ArrowLeft size={16} aria-hidden="true" />
        Empresas
      </Link>

      <h1 className="mt-2 text-3xl font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
        Reseñas de empresa
      </h1>

      <p
        role="status"
        aria-live="polite"
        className={aviso ? "mt-4 rounded-xl bg-[#EEEDFC] px-4 py-2 text-[14px] text-[#3730A3]" : "sr-only"}
      >
        {aviso}
      </p>

      {cargando && datos === undefined && (
        <p className="mt-8 rounded-2xl border border-[#E4E3F1] bg-white p-6 text-[15px] text-[#4A4A68]" aria-busy>
          Cargando empresa…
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

      {!cargando && datos === null && (
        <p className="mt-8 rounded-2xl border border-[#E4E3F1] bg-white p-6 text-[15px] text-[#4A4A68]">
          Esta empresa no existe o ya no está activa.
        </p>
      )}

      {datos && (
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <EmpresaResumen empresa={datos.empresa} />

            {datos.yaResenada ? (
              <p className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#EEEDFC] px-4 text-center text-[15px] font-bold text-[#3730A3]">
                <Check size={18} aria-hidden="true" />
                Ya dejaste tu reseña de esta empresa
              </p>
            ) : (
              <VerificacionModal empresaId={datos.empresa.id} />
            )}
          </div>

          <div className="flex flex-col gap-6">
            <h2 className="text-xl font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
              Comentarios
            </h2>
            {resenas.length === 0 ? (
              <p className="rounded-2xl border border-[#E4E3F1] bg-white p-6 text-[15px] text-[#4A4A68]">
                Aún no hay reseñas para esta empresa. ¡Sé el primero en opinar!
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
            {hayMas && (
              <button
                type="button"
                onClick={verMas}
                disabled={cargandoMas}
                className="inline-flex min-h-11 items-center justify-center self-center rounded-xl border-2 border-[#3730A3] px-5 text-sm font-bold text-[#3730A3] hover:bg-[#EEEDFC] disabled:opacity-50"
              >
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
