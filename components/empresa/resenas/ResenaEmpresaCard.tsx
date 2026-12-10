import Stars from "@/app/empresas/components/Stars";
import type { ResenaEmpresa } from "./types";

const fecha = new Intl.DateTimeFormat("es-MX", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "America/Mexico_City",
});

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca";

type ResenaEmpresaCardProps = {
  resena: ResenaEmpresa;
  nombreEmpresa: string;
  /** Respuesta publicada de la empresa (cuando el backend la soporte). */
  respuesta?: string;
  reportada: boolean;
  respondiendo?: boolean;
  /** Sin esta función no se muestra el botón «Responder». */
  onResponder?: () => void;
  onReportar: () => void;
};

export default function ResenaEmpresaCard({
  resena,
  nombreEmpresa,
  respuesta,
  reportada,
  respondiendo,
  onResponder,
  onReportar,
}: ResenaEmpresaCardProps) {
  return (
    <article className="rounded-2xl border border-linea bg-white p-6">
      <div className="flex items-start justify-between gap-4">
        <Stars rating={resena.rating} size={18} />
        {resena.verificada && (
          <span className="text-[13px] text-pizarra">Reseña verificada</span>
        )}
      </div>

      <p className="mt-2 text-[13px] text-pizarra">
        {resena.autor}
        {resena.creadoEn && ` · ${fecha.format(new Date(resena.creadoEn))}`}
      </p>

      {resena.comentario ? (
        <p className="mt-3 text-[15px] text-tinta">{resena.comentario}</p>
      ) : (
        <p className="mt-3 text-[15px] italic text-pizarra">Sin comentario, solo calificación.</p>
      )}

      {respuesta && (
        <div className="mt-4 rounded-xl bg-fondo px-4 py-3">
          <p className="text-[13px] font-bold text-marca">
            Respuesta de {nombreEmpresa}
          </p>
          <p className="mt-1 text-[15px] text-tinta">{respuesta}</p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        {!respuesta && onResponder && (
          <button
            type="button"
            onClick={onResponder}
            aria-expanded={respondiendo}
            className={`inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-marca px-4 text-sm font-bold text-marca transition-colors hover:bg-tinte ${focusRing}`}
          >
            Responder
          </button>
        )}
        <button
          type="button"
          onClick={onReportar}
          disabled={reportada}
          className={`inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-pizarra px-4 text-sm font-bold text-pizarra transition-colors hover:bg-fondo disabled:cursor-not-allowed disabled:border-[#C9C7DD] disabled:text-[#8C8AA8] disabled:hover:bg-transparent ${focusRing}`}
        >
          {reportada ? "Reportada" : "Reportar"}
        </button>
      </div>
    </article>
  );
}
