import Stars from "@/app/empresas/components/Stars";
import RatingBar from "@/app/empresas/components/RatingBar";
import type { CalificacionEmpresa } from "./types";

export default function CalificacionGeneral({ empresa }: { empresa: CalificacionEmpresa }) {
  const sinResenas = empresa.calificacion === null || empresa.totalResenas === 0;

  return (
    <section className="rounded-3xl border border-linea bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-[16px] font-bold">Calificación general</h2>
        {!sinResenas && empresa.calificacion !== null ? (
          <div className="flex items-center gap-2">
            <span className="text-[22px] font-bold leading-none tabular-nums text-tinta [font-family:var(--font-talented-grotesk),sans-serif]">
              {empresa.calificacion.toFixed(1)}
            </span>
            <Stars rating={empresa.calificacion} size={16} />
            <span className="text-[13px] text-pizarra">
              · {empresa.totalResenas === 1 ? "1 reseña" : `${empresa.totalResenas} reseñas`}
            </span>
          </div>
        ) : null}
      </div>

      {sinResenas ? (
        <p className="mt-2 text-[14px] text-pizarra">
          Cuando los estudiantes califiquen a tu empresa, aquí verás el promedio por categoría.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
          {empresa.categorias.map((categoria) => (
            <RatingBar key={categoria.label} label={categoria.label} value={categoria.value ?? 0} />
          ))}
        </div>
      )}
    </section>
  );
}
