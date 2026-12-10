import Stars from "@/app/empresas/components/Stars";
import RatingBar from "@/app/empresas/components/RatingBar";
import type { CalificacionEmpresa } from "./types";

export default function CalificacionGeneral({ empresa }: { empresa: CalificacionEmpresa }) {
  const sinResenas = empresa.calificacion === null || empresa.totalResenas === 0;

  return (
    <section className="rounded-2xl border border-linea bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <h2 className="text-lg font-bold text-tinta [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            Calificación general
          </h2>
          <p className="mt-1 text-[13px] text-pizarra">
            {empresa.totalResenas === 1 ? "1 reseña publicada" : `${empresa.totalResenas} reseñas publicadas`}
          </p>
        </div>
        {!sinResenas && empresa.calificacion !== null && (
          <div className="flex flex-col items-start sm:items-end">
            <span className="text-5xl leading-none font-bold text-tinta [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
              {empresa.calificacion.toFixed(1)}
            </span>
            <Stars rating={empresa.calificacion} size={20} className="mt-2" />
          </div>
        )}
      </div>

      <hr className="my-6 border-linea" />

      {sinResenas ? (
        <p className="text-[15px] text-pizarra">
          Cuando los estudiantes califiquen a tu empresa, aquí verás el promedio por categoría.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {empresa.categorias.map((categoria) => (
            <RatingBar key={categoria.label} label={categoria.label} value={categoria.value ?? 0} />
          ))}
        </div>
      )}
    </section>
  );
}
