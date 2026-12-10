import { BadgeCheck, Flag } from "lucide-react";
import Stars from "./Stars";
import type { ResenaVista } from "../data/types";

const fecha = new Intl.DateTimeFormat("es-MX", {
  day: "2-digit",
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

export default function ResenaCard({ resena, reportada, onReportar, onEditar, onBorrar }: ResenaCardProps) {
  return (
    <article className="rounded-2xl border border-[#E4E3F1] bg-white p-6">
      <div className="flex items-start justify-between gap-4">
        <Stars rating={resena.rating} size={18} />
        {resena.esMia && (
          <span className="rounded-full bg-[#EEEDFC] px-3 py-1 text-[13px] font-bold text-[#3730A3]">Tu reseña</span>
        )}
      </div>
      <p className="mt-2 text-[13px] text-[#4A4A68]">
        {resena.autor}
        {resena.creadoEn && ` · ${fecha.format(new Date(resena.creadoEn))}`}
      </p>
      {resena.comentario ? (
        <p className="mt-3 text-[15px] text-[#12122B]">{resena.comentario}</p>
      ) : (
        <p className="mt-3 text-[15px] italic text-[#4A4A68]">Sin comentario, solo calificación.</p>
      )}
      <div className="mt-4 flex items-center justify-between">
        {resena.verificada ? (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#15803D]">
            <BadgeCheck size={16} aria-hidden="true" />
            Reseña verificada
          </span>
        ) : (
          <span />
        )}
        {resena.esMia && (onEditar || onBorrar) && (
          <div className="flex gap-1">
            {onEditar && (
              <button
                type="button"
                onClick={onEditar}
                className="inline-flex min-h-11 items-center rounded-lg px-2 text-[13px] font-bold text-[#3730A3] hover:underline"
              >
                Editar
              </button>
            )}
            {onBorrar && (
              <button
                type="button"
                onClick={onBorrar}
                className="inline-flex min-h-11 items-center rounded-lg px-2 text-[13px] font-bold text-[#B42318] hover:underline"
              >
                Borrar
              </button>
            )}
          </div>
        )}
        {!resena.esMia && (
          <button
            type="button"
            onClick={onReportar}
            disabled={reportada}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-[13px] font-bold text-[#3730A3] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3] disabled:cursor-not-allowed disabled:text-[#8C8AA8] disabled:no-underline"
          >
            <Flag size={14} aria-hidden="true" />
            {reportada ? "Reportada" : "Reportar"}
          </button>
        )}
      </div>
    </article>
  );
}
