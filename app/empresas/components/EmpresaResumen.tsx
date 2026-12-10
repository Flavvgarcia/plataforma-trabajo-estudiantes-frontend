import { BadgeCheck, Briefcase, ExternalLink, MapPin, Users } from "lucide-react";
import Link from "next/link";
import Stars from "./Stars";
import RatingBar from "./RatingBar";
import type { EmpresaVista } from "../data/types";

function dominio(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default function EmpresaResumen({ empresa }: { empresa: EmpresaVista }) {
  const sinResenas = empresa.calificacion === null || empresa.totalResenas === 0;
  const vacantes = empresa.vacantes ?? [];

  return (
    <section aria-labelledby="empresa-nombre" className="rounded-3xl border border-linea bg-white p-5 sm:p-6">
      <div className="flex items-start gap-4">
        {empresa.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- el logo lo sirve el backend por el proxy
          <img src={empresa.logoUrl} alt="" width={64} height={64} className="size-16 shrink-0 rounded-2xl border border-linea object-cover" />
        ) : (
          <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-2xl bg-tinte text-2xl font-bold text-marca">
            {empresa.nombre.slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h1 id="empresa-nombre" className="flex flex-wrap items-center gap-2 text-[24px]! font-bold leading-tight tracking-tight text-tinta sm:text-[28px]!">
            {empresa.nombre}
            {empresa.verificada && <BadgeCheck size={22} className="shrink-0 text-[#15803D]" aria-label="Empresa verificada" />}
          </h1>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] text-pizarra">
            {empresa.sector ? <li>{empresa.sector}</li> : null}
            {empresa.ubicacion ? (
              <li className="inline-flex items-center gap-1"><MapPin size={14} aria-hidden="true" /> {empresa.ubicacion}</li>
            ) : null}
            {empresa.tamano ? (
              <li className="inline-flex items-center gap-1"><Users size={14} aria-hidden="true" /> {empresa.tamano}</li>
            ) : null}
            {empresa.sitioWeb ? (
              <li>
                <a href={empresa.sitioWeb} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-marca hover:underline">
                  {dominio(empresa.sitioWeb)} <ExternalLink size={13} aria-hidden="true" />
                </a>
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      {empresa.descripcion && <p className="mt-4 whitespace-pre-line text-[14.5px] leading-relaxed text-tinta">{empresa.descripcion}</p>}

      <div className="mt-6 border-t border-linea pt-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 className="text-[16px]! font-bold">Calificación</h2>
          {!sinResenas ? (
            <div className="flex items-center gap-2">
              <span className="text-[22px] font-bold leading-none tabular-nums text-tinta [font-family:var(--font-talented-grotesk),sans-serif]">
                {empresa.calificacion!.toFixed(1)}
              </span>
              <Stars rating={empresa.calificacion!} size={16} />
              <span className="text-[13px] text-pizarra">
                · {empresa.totalResenas === 1 ? "1 reseña" : `${empresa.totalResenas} reseñas`}
              </span>
            </div>
          ) : null}
        </div>
        {sinResenas ? (
          <p className="mt-2 text-[14px] text-pizarra">
            Aún no tiene calificaciones. Cuando haya reseñas verás el promedio por categoría.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
            {empresa.categorias.map((categoria) => (
              <RatingBar key={categoria.label} label={categoria.label} value={categoria.value} />
            ))}
          </div>
        )}
      </div>

      {vacantes.length > 0 ? (
        <div className="mt-6 border-t border-linea pt-5">
          <h2 className="text-[16px]! font-bold">
            Vacantes abiertas <span className="font-normal text-pizarra">({vacantes.length})</span>
          </h2>
          <ul className="mt-3 divide-y divide-linea overflow-hidden rounded-2xl border border-linea">
            {vacantes.slice(0, 5).map((v) => (
              <li key={v.id}>
                <Link href={`/vacantes/${v.id}`} className="flex items-center gap-3 px-4 py-2.5 text-[14px] font-semibold hover:bg-fondo">
                  <Briefcase size={16} aria-hidden="true" className="shrink-0 text-marca" />
                  <span className="min-w-0 flex-1 truncate">{v.titulo}</span>
                  <span aria-hidden="true" className="text-marca">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
