import { BadgeCheck, Flag } from "lucide-react";
import Stars from "@/app/empresas/components/Stars";
import type { ResenaEmpresa } from "./types";

const fecha = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Mexico_City",
});

type ResenaEmpresaCardProps = {
  resena: ResenaEmpresa;
  reportada: boolean;
  onReportar: () => void;
};

/** Misma forma que la reseña del directorio de empresas, para que se vean igual en los dos lados. */
export default function ResenaEmpresaCard({ resena, reportada, onReportar }: ResenaEmpresaCardProps) {
  return (
    <article className="rounded-2xl border border-linea bg-white p-5">
      <div className="flex items-center gap-2">
        <Stars rating={resena.rating} size={14} />
        <span className="text-[13px] font-bold tabular-nums text-tinta">{resena.rating.toFixed(1)}</span>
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

      <div className="-mb-1.5 -mr-2.5 mt-2 flex justify-end">
        <button
          type="button"
          onClick={onReportar}
          disabled={reportada}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-bold text-pizarra transition-colors hover:bg-fondo hover:text-marca disabled:cursor-not-allowed disabled:text-[#8C8AA8] disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
        >
          <Flag size={13} aria-hidden="true" />
          {reportada ? "Reportada" : "Reportar"}
        </button>
      </div>
    </article>
  );
}
