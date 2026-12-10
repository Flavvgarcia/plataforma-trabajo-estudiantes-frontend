import { BadgeCheck, Flag, Pencil, Trash2 } from "lucide-react";
import Stars from "./Stars";
import type { ResenaVista } from "../data/types";

const fecha = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Mexico_City",
});

type ResenaCardProps = {
  resena: ResenaVista;
  reportada: boolean;
  onReportar: () => void;
  onEditar?: () => void;
  onBorrar?: () => void;
};

const accion =
  "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca";

export default function ResenaCard({ resena, reportada, onReportar, onEditar, onBorrar }: ResenaCardProps) {
  return (
    <article className="rounded-2xl border border-linea bg-white p-5">
      <div className="flex items-center gap-2">
        <Stars rating={resena.rating} size={14} />
        <span className="text-[13px] font-bold tabular-nums text-tinta">{resena.rating.toFixed(1)}</span>
        {resena.esMia && (
          <span className="ml-auto rounded-full bg-tinte px-2.5 py-0.5 text-[12px] font-bold text-marca">Tu reseña</span>
        )}
      </div>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[12.5px] text-pizarra">
        <span>{resena.autor}</span>
        {resena.creadoEn && <span>· {fecha.format(new Date(resena.creadoEn))}</span>}
        {resena.verificada && (
          <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
            · <BadgeCheck size={13} aria-hidden="true" /> Verificada
          </span>
        )}
      </p>
      {resena.comentario ? (
        <p className="mt-2.5 whitespace-pre-line text-[14.5px] leading-relaxed text-tinta">{resena.comentario}</p>
      ) : (
        <p className="mt-2.5 text-[14px] italic text-pizarra">Sin comentario, solo calificación.</p>
      )}

      {(resena.esMia && (onEditar || onBorrar)) || !resena.esMia ? (
        <div className="-mb-1.5 -mr-2.5 mt-2 flex justify-end gap-1">
          {resena.esMia && onEditar && (
            <button type="button" onClick={onEditar} className={`${accion} text-marca hover:bg-tinte`}>
              <Pencil size={13} aria-hidden="true" /> Editar
            </button>
          )}
          {resena.esMia && onBorrar && (
            <button type="button" onClick={onBorrar} className={`${accion} text-[#B42318] hover:bg-[#FEF3F2]`}>
              <Trash2 size={13} aria-hidden="true" /> Borrar
            </button>
          )}
          {!resena.esMia && (
            <button
              type="button"
              onClick={onReportar}
              disabled={reportada}
              className={`${accion} text-pizarra hover:bg-fondo hover:text-marca disabled:cursor-not-allowed disabled:text-[#8C8AA8] disabled:hover:bg-transparent`}
            >
              <Flag size={13} aria-hidden="true" />
              {reportada ? "Reportada" : "Reportar"}
            </button>
          )}
        </div>
      ) : null}
    </article>
  );
}
