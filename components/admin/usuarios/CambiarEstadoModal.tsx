"use client";

import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import type { UsuarioAdmin } from "./types";

interface Props {
  usuario: UsuarioAdmin;
  motivoMin: number;
  motivoMax: number;
  /** Lanza un Error con el mensaje a mostrar si la operación falla. */
  onConfirmar: (motivo: string) => Promise<void>;
  onCerrar: () => void;
}

/**
 * Modal para suspender o reactivar una cuenta. El backend exige un motivo,
 * que queda en la bitácora de auditoría.
 */
export function CambiarEstadoModal({ usuario, motivoMin, motivoMax, onConfirmar, onCerrar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const motivoRef = useRef<HTMLTextAreaElement>(null);
  const tituloId = useId();
  const motivoId = useId();
  const ayudaId = useId();
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const suspender = usuario.estado !== "suspendido";
  const largo = motivo.trim().length;
  const valido = largo >= motivoMin && largo <= motivoMax;

  // <dialog> nativo: atrapa el foco, cierra con Esc y oscurece el fondo.
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    motivoRef.current?.focus();
    return () => dialog?.close();
  }, []);

  const cerrar = () => {
    if (!enviando) onCerrar();
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valido || enviando) return;
    setEnviando(true);
    setError("");
    try {
      await onConfirmar(motivo.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo completar la acción.");
      setEnviando(false);
    }
  };

  const color = suspender
    ? "bg-[#B42318] hover:bg-[#912018]"
    : "bg-[#1F7A3E] hover:bg-[#186331]";

  return (
    <dialog
      ref={ref}
      aria-labelledby={tituloId}
      onCancel={(e) => {
        e.preventDefault();
        cerrar();
      }}
      className="fixed inset-0 m-auto max-h-[88dvh] w-[min(94vw,520px)] overflow-y-auto rounded-2xl border border-[#E4E3F1] bg-white p-6 text-[#12122B] shadow-xl backdrop:bg-[#15152a]/40"
    >
      <div className="flex items-start justify-between gap-3">
        <h2
          id={tituloId}
          className="text-[20px] font-bold [font-family:var(--font-talented-grotesk),Arial,sans-serif]"
        >
          {suspender ? "Suspender cuenta" : "Reactivar cuenta"}
        </h2>
        <button
          type="button"
          onClick={cerrar}
          disabled={enviando}
          aria-label="Cerrar ventana"
          className="rounded-lg p-2 hover:bg-[#EEEDFC] disabled:opacity-40"
        >
          <X size={19} aria-hidden />
        </button>
      </div>

      <div className="mt-3 rounded-xl bg-[#F7F6FC] px-4 py-3">
        <p className="text-[15px] font-bold">{usuario.nombre}</p>
        <p className="text-[14px] text-[#4A4A68]">{usuario.correo}</p>
      </div>

      <p className="mt-4 text-[14px] text-[#4A4A68]">
        {suspender
          ? "La cuenta no podrá iniciar sesión ni usar la plataforma hasta que se reactive."
          : "La cuenta podrá volver a iniciar sesión y usar la plataforma."}
      </p>

      <form onSubmit={enviar} className="mt-4 grid gap-4">
        <div className="grid gap-1.5">
          <label htmlFor={motivoId} className="text-[14px] font-semibold">
            Motivo
          </label>
          <textarea
            id={motivoId}
            ref={motivoRef}
            required
            rows={3}
            minLength={motivoMin}
            maxLength={motivoMax}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            disabled={enviando}
            aria-describedby={ayudaId}
            placeholder={suspender ? "Ej. Reportes repetidos por contenido inapropiado" : "Ej. Se aclaró la situación con el usuario"}
            className="resize-y rounded-xl border border-[#CFCDE3] p-3 text-[14px] outline-none focus:border-[#3730A3] focus:ring-2 focus:ring-[#3730A3]/20 disabled:bg-[#F7F6FC]"
          />
          <p id={ayudaId} className="flex justify-between text-[13px] text-[#4A4A68]">
            <span>Queda registrado en la bitácora de auditoría.</span>
            <span aria-live="polite">
              {largo < motivoMin ? `Mínimo ${motivoMin} caracteres` : `${largo}/${motivoMax}`}
            </span>
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-[#FDECEC] px-4 py-2 text-[14px] text-[#B42318]">
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={cerrar}
            disabled={enviando}
            className="h-11 rounded-xl border-2 border-[#4A4A68] px-5 text-[15px] font-semibold text-[#4A4A68] hover:bg-[#F7F6FC] disabled:opacity-40"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!valido || enviando}
            className={`h-11 rounded-xl px-5 text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${color}`}
          >
            {enviando ? "Guardando…" : suspender ? "Suspender cuenta" : "Reactivar cuenta"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
