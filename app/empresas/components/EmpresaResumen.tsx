import { BadgeCheck, MapPin } from "lucide-react";
import Stars from "./Stars";
import RatingBar from "./RatingBar";
import type { EmpresaVista } from "../data/types";

export default function EmpresaResumen({ empresa }: { empresa: EmpresaVista }) {
  const lugar = [empresa.sector, empresa.ubicacion].filter(Boolean).join(" · ");
  const sinResenas = empresa.calificacion === null || empresa.totalResenas === 0;

  return (
    <section className="rounded-2xl border border-[#E4E3F1] bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            {empresa.nombre}
            {empresa.verificada && (
              <BadgeCheck size={22} className="shrink-0 text-[#15803D]" aria-label="Empresa verificada" />
            )}
          </h2>
          {lugar && (
            <p className="mt-1 flex items-center gap-1 text-[15px] text-[#4A4A68]">
              <MapPin size={16} aria-hidden="true" className="shrink-0" />
              {lugar}
            </p>
          )}
        </div>
        {!sinResenas && empresa.calificacion !== null && (
          <div className="flex flex-col items-start sm:items-end">
            <span className="text-5xl leading-none font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
              {empresa.calificacion.toFixed(1)}
            </span>
            <Stars rating={empresa.calificacion} size={20} className="mt-2" />
            <span className="mt-2 text-[13px] text-[#4A4A68]">
              {empresa.totalResenas === 1 ? "1 reseña publicada" : `${empresa.totalResenas} reseñas publicadas`}
            </span>
          </div>
        )}
      </div>

      {empresa.descripcion && <p className="mt-4 text-[15px] text-[#12122B]">{empresa.descripcion}</p>}

      <hr className="my-6 border-[#E4E3F1]" />

      {sinResenas ? (
        <p className="text-[15px] text-[#4A4A68]">
          Esta empresa aún no tiene calificaciones. Cuando haya reseñas verás el promedio por categoría.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {empresa.categorias.map((categoria) => (
            <RatingBar key={categoria.label} label={categoria.label} value={categoria.value} />
          ))}
        </div>
      )}
    </section>
  );
}
