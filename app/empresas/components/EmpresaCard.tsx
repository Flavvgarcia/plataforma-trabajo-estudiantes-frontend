import { ArrowRight, BadgeCheck, MapPin } from "lucide-react";
import Link from "next/link";
import Stars from "./Stars";
import type { EmpresaVista } from "../data/types";

export default function EmpresaCard({ empresa }: { empresa: EmpresaVista }) {

  return (
    <Link
      href={`/empresas/${empresa.id}`}
      className="group flex flex-col rounded-2xl border border-linea bg-white p-5 transition hover:border-marca/40 hover:shadow-[0_8px_24px_rgba(18,18,43,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
    >
      <div className="flex items-start justify-between gap-4">
        {empresa.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- el logo lo sirve el backend por el proxy
          <img
            src={empresa.logoUrl}
            alt=""
            width={48}
            height={48}
            className="size-12 shrink-0 rounded-xl border border-linea object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-12 shrink-0 place-items-center rounded-xl bg-tinte text-lg font-bold text-marca"
          >
            {empresa.nombre.slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-1.5 text-[17px]! font-bold leading-snug text-tinta [font-family:var(--font-body)] group-hover:text-marca">
            {empresa.nombre}
            {empresa.verificada && (
              <BadgeCheck size={18} className="shrink-0 text-[#15803D]" aria-label="Empresa verificada" />
            )}
          </h2>
          {empresa.sector && <p className="mt-0.5 text-[13px] text-pizarra">{empresa.sector}</p>}
          {empresa.ubicacion && (
            <p className="mt-0.5 flex items-start gap-1 text-[13px] text-pizarra">
              <MapPin size={14} aria-hidden="true" className="mt-[3px] shrink-0" />
              {empresa.ubicacion}
            </p>
          )}
          {empresa.tamano && <p className="mt-0.5 text-[12px] text-[#6B6A8A]">{empresa.tamano}</p>}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        {empresa.calificacion !== null ? (
          <>
            <span className="text-[14px] font-bold tabular-nums text-tinta">{empresa.calificacion.toFixed(1)}</span>
            <Stars rating={empresa.calificacion} size={14} />
            <span className="text-[13px] text-pizarra">
              {empresa.totalResenas === 1 ? "1 reseña" : `${empresa.totalResenas} reseñas`}
            </span>
          </>
        ) : (
          <span className="text-[13px] text-pizarra">Sin reseñas todavía</span>
        )}
      </div>

      {empresa.vacantesVigentes !== undefined && empresa.vacantesVigentes > 0 && (
        <p className="mt-1.5 text-[13px] font-semibold text-marca">
          {empresa.vacantesVigentes === 1 ? "1 vacante vigente" : `${empresa.vacantesVigentes} vacantes vigentes`}
        </p>
      )}

      <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-bold text-marca group-hover:underline">
        Ver reseñas
        <ArrowRight size={16} aria-hidden="true" />
      </span>
    </Link>
  );
}
