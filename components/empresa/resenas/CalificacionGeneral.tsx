import Stars from "@/app/empresas/components/Stars";
import RatingBar from "@/app/empresas/components/RatingBar";
import type { Empresa } from "@/app/empresas/data/empresas";

export default function CalificacionGeneral({ empresa }: { empresa: Empresa }) {
  return (
    <section className="rounded-2xl border border-[#E4E3F1] bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <h2 className="text-lg font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            Calificación general
          </h2>
          <p className="mt-1 text-[13px] text-[#4A4A68]">
            {empresa.totalResenas} reseñas verificadas
          </p>
        </div>
        <div className="flex flex-col items-start sm:items-end">
          <span className="text-5xl leading-none font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            {empresa.rating.toFixed(1)}
          </span>
          <Stars rating={empresa.rating} size={20} className="mt-2" />
        </div>
      </div>

      <hr className="my-6 border-[#E4E3F1]" />

      <div className="flex flex-col gap-5">
        {empresa.categorias.map((categoria) => (
          <RatingBar
            key={categoria.label}
            label={categoria.label}
            value={categoria.value}
          />
        ))}
      </div>
    </section>
  );
}
