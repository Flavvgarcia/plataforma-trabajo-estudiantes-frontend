import { ArrowRight, BadgeCheck, MapPin } from "lucide-react";
import Link from "next/link";
import Stars from "./Stars";
import type { EmpresaVista } from "../data/types";

export default function EmpresaCard({ empresa }: { empresa: EmpresaVista }) {
  const lugar = [empresa.sector, empresa.ubicacion].filter(Boolean).join(" · ");

  return (
    <Link
      href={`/empresas/${empresa.id}`}
      className="group flex flex-col rounded-2xl border border-[#E4E3F1] bg-white p-6 transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
    >
      <div className="flex items-start justify-between gap-4">
        {empresa.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- el logo lo sirve el backend por el proxy
          <img
            src={empresa.logoUrl}
            alt=""
            width={48}
            height={48}
            className="size-12 shrink-0 rounded-xl border border-[#E4E3F1] object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#EEEDFC] text-lg font-bold text-[#3730A3]"
          >
            {empresa.nombre.slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-1.5 text-lg font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif] group-hover:text-[#3730A3]">
            {empresa.nombre}
            {empresa.verificada && (
              <BadgeCheck size={18} className="shrink-0 text-[#15803D]" aria-label="Empresa verificada" />
            )}
          </h2>
          {lugar && (
            <p className="mt-1 flex items-center gap-1 text-[13px] text-[#4A4A68]">
              <MapPin size={14} aria-hidden="true" className="shrink-0" />
              {lugar}
            </p>
          )}
          {empresa.tamano && <p className="mt-0.5 text-[12px] text-[#6B6A8A]">{empresa.tamano}</p>}
        </div>
        {empresa.calificacion !== null && (
          <span className="text-2xl leading-none font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            {empresa.calificacion.toFixed(1)}
          </span>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2">
        {empresa.calificacion !== null ? (
          <>
            <Stars rating={empresa.calificacion} size={16} />
            <span className="text-[13px] text-[#4A4A68]">
              {empresa.totalResenas === 1 ? "1 reseña" : `${empresa.totalResenas} reseñas`}
            </span>
          </>
        ) : (
          <span className="text-[13px] text-[#4A4A68]">Sin reseñas todavía</span>
        )}
      </div>

      {empresa.vacantesVigentes !== undefined && empresa.vacantesVigentes > 0 && (
        <p className="mt-2 text-[13px] text-[#4A4A68]">
          {empresa.vacantesVigentes === 1 ? "1 vacante vigente" : `${empresa.vacantesVigentes} vacantes vigentes`}
        </p>
      )}

      <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-[#3730A3] group-hover:underline">
        Ver reseñas
        <ArrowRight size={16} aria-hidden="true" />
      </span>
    </Link>
  );
}
