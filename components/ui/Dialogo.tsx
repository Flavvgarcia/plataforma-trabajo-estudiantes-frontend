"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

const fuenteTitulo = { fontFamily: "var(--font-display), sans-serif" } as const;
const botonSecundario =
  "inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-xl border border-linea bg-white text-tinta text-[14px] font-bold hover:bg-fondo disabled:opacity-60 transition-colors cursor-pointer";


interface ModalProps {
  titulo: string;
  descripcion?: string;
  abierto: boolean;
  onCerrar: () => void;
  children: ReactNode;
  /** Botones al pie; si se omite, el contenido trae los suyos. */
  pie?: ReactNode;
  ancho?: "sm" | "md";
}

/**
 * Ventana emergente sobre `<dialog>` nativo: atrapa el foco, cierra con Esc o al tocar fuera.
 * En móvil sale desde abajo, como hoja.
 */
export function Modal({ titulo, descripcion, abierto, onCerrar, children, pie, ancho = "md" }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const tituloId = useId();
  const descId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={tituloId}
      aria-describedby={descripcion ? descId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onCerrar();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
      className={`m-0 mt-auto w-full max-w-none max-h-[92dvh] rounded-t-3xl p-0 bg-white text-tinta shadow-2xl backdrop:bg-tinta/40 backdrop:backdrop-blur-[2px] sm:m-auto sm:rounded-3xl ${
        ancho === "sm" ? "sm:max-w-[420px]" : "sm:max-w-[560px]"
      }`}
    >
      {abierto ? (
        <div className="flex max-h-[92dvh] flex-col">
          <header className="flex items-start justify-between gap-3 border-b border-linea px-5 pt-5 pb-4">
            <div className="min-w-0">
              <h2 id={tituloId} className="text-[18px]! font-bold" style={fuenteTitulo}>
                {titulo}
              </h2>
              {descripcion ? (
                <p id={descId} className="mt-0.5 text-[13px] text-pizarra">
                  {descripcion}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onCerrar}
              aria-label="Cerrar"
              className="-mr-1.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-pizarra hover:bg-fondo cursor-pointer"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </header>
          <div className="overflow-y-auto px-5 py-4">{children}</div>
          {pie ? (
            <footer className="flex justify-end gap-2 border-t border-linea px-5 py-3.5">{pie}</footer>
          ) : null}
        </div>
      ) : null}
    </dialog>
  );
}

/* ---------- Confirmación ---------- */

interface ConfirmarProps {
  abierto: boolean;
  titulo: string;
  mensaje: ReactNode;
  /** Texto del botón de confirmar, por ejemplo «Eliminar» o «Retirar». */
  accion?: string;
  /** Texto del botón mientras se procesa. */
  accionOcupado?: string;
  ocupado?: boolean;
  onConfirmar: () => void;
  onCerrar: () => void;
}

/** Confirmación de una acción destructiva o irreversible. */
export function Confirmar({ abierto, titulo, mensaje, accion = "Eliminar", accionOcupado = "Eliminando…", ocupado, onConfirmar, onCerrar }: ConfirmarProps) {
  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      titulo={titulo}
      ancho="sm"
      pie={
        <>
          <button type="button" onClick={onCerrar} className={botonSecundario}>
            Cancelar
          </button>
          <button
            type="button"
            disabled={ocupado}
            onClick={onConfirmar}
            className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-xl bg-[#B42318] text-white text-[14px] font-bold hover:bg-[#912018] disabled:opacity-60 cursor-pointer"
          >
            {ocupado ? accionOcupado : accion}
          </button>
        </>
      }
    >
      <div className="text-[14px] leading-relaxed text-pizarra">{mensaje}</div>
    </Modal>
  );
}

