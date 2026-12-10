"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

/* ---------- Formato ---------- */

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** "2024-03-01" → "mar 2024". */
export function mesAnio(iso: string | null): string | null {
  if (!iso) return null;
  const [a, m] = iso.split("-");
  const mes = MESES[Number(m) - 1];
  return mes ? `${mes} ${a}` : a;
}

/** Rango legible con duración: "mar 2024 – sep 2024 · 6 meses". */
export function rangoFechas(inicio: string | null, fin: string | null, enCurso = false): string | null {
  const i = mesAnio(inicio);
  const f = enCurso || (inicio && !fin) ? "Actualidad" : mesAnio(fin);
  if (!i && !f) return null;
  const texto = i && f ? `${i} – ${f}` : (i ?? f)!;
  if (!inicio) return texto;
  const desde = new Date(`${inicio}T00:00:00`);
  const hasta = fin && !enCurso ? new Date(`${fin}T00:00:00`) : new Date();
  const meses = (hasta.getFullYear() - desde.getFullYear()) * 12 + hasta.getMonth() - desde.getMonth() + 1;
  if (meses < 1) return texto;
  const anios = Math.floor(meses / 12);
  const resto = meses % 12;
  const dur = [anios ? `${anios} ${anios === 1 ? "año" : "años"}` : "", resto ? `${resto} ${resto === 1 ? "mes" : "meses"}` : ""]
    .filter(Boolean)
    .join(" ");
  return `${texto} · ${dur}`;
}

/** Ordena primero lo vigente y luego por fecha de inicio, de lo más reciente a lo más antiguo. */
export function porReciente<T extends { fecha_inicio: string | null; fecha_fin: string | null; en_curso?: boolean }>(
  lista: T[],
): T[] {
  const vigente = (x: T) => (x.en_curso || (x.fecha_inicio && !x.fecha_fin) ? 1 : 0);
  return [...lista].sort(
    (a, b) => vigente(b) - vigente(a) || (b.fecha_inicio ?? "").localeCompare(a.fecha_inicio ?? ""),
  );
}

/* ---------- Estilos compartidos ---------- */

export const estiloCampo =
  "w-full rounded-xl border border-linea bg-white px-3 py-2.5 text-[14px] text-tinta placeholder:text-[#6B6A8A] focus:outline-none focus:border-marca focus:ring-2 focus:ring-marca/15 disabled:bg-fondo";
export const estiloEtiqueta = "block text-[12px] font-bold text-pizarra mb-1";
export const botonPrimario =
  "inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-marca text-white text-[14px] font-bold hover:bg-marca-oscuro disabled:opacity-60 transition-colors cursor-pointer";
export const botonSecundario =
  "inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-xl border border-linea bg-white text-tinta text-[14px] font-bold hover:bg-fondo disabled:opacity-60 transition-colors cursor-pointer";
export const fuenteTitulo = { fontFamily: "var(--font-display), sans-serif" } as const;

/* ---------- Ventana emergente ---------- */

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
  mensaje: string;
  accion?: string;
  ocupado?: boolean;
  onConfirmar: () => void;
  onCerrar: () => void;
}

export function Confirmar({ abierto, titulo, mensaje, accion = "Eliminar", ocupado, onConfirmar, onCerrar }: ConfirmarProps) {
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
            {ocupado ? "Eliminando…" : accion}
          </button>
        </>
      }
    >
      <p className="text-[14px] text-pizarra">{mensaje}</p>
    </Modal>
  );
}

/* ---------- Piezas pequeñas ---------- */

export function EtiquetaCv() {
  return (
    <span className="rounded-full bg-tinte px-2 py-0.5 text-[11px] font-bold text-marca whitespace-nowrap">
      Del CV
    </span>
  );
}

export function Vacio({ titulo, texto, accion }: { titulo: string; texto: string; accion?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-linea bg-white px-5 py-8 text-center">
      <p className="text-[15px] font-bold text-tinta">{titulo}</p>
      <p className="mx-auto mt-1 max-w-[360px] text-[13px] text-pizarra">{texto}</p>
      {accion ? <div className="mt-4">{accion}</div> : null}
    </div>
  );
}

export function BotonIcono({
  etiqueta,
  onClick,
  peligro,
  disabled,
  children,
}: {
  etiqueta: string;
  onClick: () => void;
  peligro?: boolean;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      title={etiqueta}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-pizarra transition-colors disabled:opacity-50 cursor-pointer ${
        peligro ? "hover:bg-[#FEF3F2] hover:text-[#B42318]" : "hover:bg-tinte hover:text-marca"
      }`}
    >
      {children}
    </button>
  );
}

/** Aviso flotante que se cierra solo. */
export function Aviso({ aviso, onCerrar }: { aviso: { tono: "ok" | "error"; texto: string } | null; onCerrar: () => void }) {
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(onCerrar, aviso.tono === "error" ? 7000 : 3500);
    return () => clearTimeout(t);
  }, [aviso, onCerrar]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 lg:bottom-6">
      {aviso ? (
        <div
          role={aviso.tono === "error" ? "alert" : "status"}
          className={`pointer-events-auto flex max-w-[480px] items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-medium text-white shadow-lg ${
            aviso.tono === "error" ? "bg-[#B42318]" : "bg-tinta"
          }`}
        >
          <span>{aviso.texto}</span>
          <button type="button" onClick={onCerrar} aria-label="Cerrar aviso" className="opacity-80 hover:opacity-100 cursor-pointer">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
