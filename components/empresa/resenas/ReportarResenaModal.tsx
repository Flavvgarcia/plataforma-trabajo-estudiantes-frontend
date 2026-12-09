"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { CATEGORIAS_REPORTE, DETALLE_MAX, DETALLE_MIN } from "./resenasService";
import type { CategoriaReporte, ResenaEmpresa } from "./types";

interface Props {
  resena: ResenaEmpresa;
  /** Lanza un Error con el mensaje a mostrar si falla. */
  onConfirmar: (categoria: CategoriaReporte, detalle: string) => Promise<void>;
  onCerrar: () => void;
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]";

/** Reporte de una reseña: lo revisa un administrador en Moderación. */
export default function ReportarResenaModal({ resena, onConfirmar, onCerrar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const primeraOpcionRef = useRef<HTMLInputElement>(null);
  const tituloId = useId();
  const detalleId = useId();
  const ayudaId = useId();
  const [categoria, setCategoria] = useState<CategoriaReporte | null>(null);
  const [detalle, setDetalle] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const largo = detalle.trim().length;
  const valido = categoria !== null && largo >= DETALLE_MIN && largo <= DETALLE_MAX;

  // <dialog> nativo: atrapa el foco, cierra con Esc y oscurece el fondo.
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    primeraOpcionRef.current?.focus();
    return () => dialog?.close();
  }, []);

  const cerrar = () => {
    if (!enviando) onCerrar();
  };

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valido || !categoria || enviando) return;
    setEnviando(true);
    setError("");
    try {
      await onConfirmar(categoria, detalle.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar el reporte.");
      setEnviando(false);
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={tituloId}
      onCancel={(e) => {
        e.preventDefault();
        cerrar();
      }}
      className="fixed inset-0 m-auto max-h-[88dvh] w-[min(94vw,540px)] overflow-y-auto rounded-2xl border border-[#E4E3F1] bg-white p-6 text-[#12122B] shadow-xl backdrop:bg-[#15152a]/40"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id={tituloId} className="text-[20px] font-bold [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
          Reportar reseña
        </h2>
        <button
          type="button"
          onClick={cerrar}
          disabled={enviando}
          aria-label="Cerrar ventana"
          className={`rounded-lg p-2 hover:bg-[#EEEDFC] disabled:opacity-40 ${focusRing}`}
        >
          <X size={19} aria-hidden />
        </button>
      </div>

      {resena.comentario && (
        <blockquote className="mt-3 rounded-xl bg-[#F7F6FC] px-4 py-3 text-[14px] text-[#12122B]">
          “{resena.comentario}”
        </blockquote>
      )}

      <p className="mt-4 text-[14px] text-[#4A4A68]">
        Un administrador revisará el reporte. La reseña sigue visible mientras tanto.
      </p>

      <form onSubmit={enviar} className="mt-4 grid gap-5">
        <fieldset className="grid gap-2" disabled={enviando}>
          <legend className="mb-1 text-[14px] font-semibold">¿Qué problema tiene?</legend>
          {CATEGORIAS_REPORTE.map(({ valor, label }, i) => (
            <label
              key={valor}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-[#E4E3F1] px-4 text-[14px] has-[:checked]:border-[#3730A3] has-[:checked]:bg-[#EEEDFC]"
            >
              <input
                ref={i === 0 ? primeraOpcionRef : undefined}
                type="radio"
                name="categoria"
                value={valor}
                checked={categoria === valor}
                onChange={() => setCategoria(valor)}
                className="size-4 accent-[#3730A3]"
              />
              {label}
            </label>
          ))}
        </fieldset>

        <div className="grid gap-1.5">
          <label htmlFor={detalleId} className="text-[14px] font-semibold">
            Explica por qué la reportas
          </label>
          <textarea
            id={detalleId}
            required
            rows={3}
            minLength={DETALLE_MIN}
            maxLength={DETALLE_MAX}
            value={detalle}
            onChange={(e) => setDetalle(e.target.value)}
            disabled={enviando}
            aria-describedby={ayudaId}
            className="resize-y rounded-xl border border-[#8C8AA8] p-3 text-[14px] outline-none focus:border-[#3730A3] focus:ring-2 focus:ring-[#EEEDFC] disabled:bg-[#F7F6FC]"
          />
          <p id={ayudaId} className="text-right text-[13px] text-[#4A4A68]" aria-live="polite">
            {largo < DETALLE_MIN ? `Mínimo ${DETALLE_MIN} caracteres` : `${largo}/${DETALLE_MAX}`}
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-[#FDECEC] px-4 py-2 text-[14px] text-[#B42318]">
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={cerrar}
            disabled={enviando}
            className={`inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[#4A4A68] px-5 text-sm font-bold text-[#4A4A68] hover:bg-[#F7F6FC] disabled:opacity-40 ${focusRing}`}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!valido || enviando}
            className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-[#3730A3] px-5 text-sm font-bold text-white hover:bg-[#2E2888] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
          >
            {enviando ? "Enviando…" : "Enviar reporte"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
