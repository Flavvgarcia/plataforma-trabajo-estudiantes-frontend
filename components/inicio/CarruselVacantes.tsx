"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, Clock, MapPin } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { CircularMatchBadge } from "@/components/vacantes/CircularMatchBadge";
import { MODALIDAD_LABELS, TIPO_VACANTE_LABELS, type VacanteConCoincidencia } from "@/components/vacantes/data/types";

function diasRestantes(iso: string): number | null {
  const fin = new Date(iso).getTime();
  if (Number.isNaN(fin)) return null;
  return Math.ceil((fin - Date.now()) / 86_400_000);
}

function TarjetaVacante({ vacante, posicion, total }: { vacante: VacanteConCoincidencia; posicion: number; total: number }) {
  const lugar = vacante.modalidad === "remoto" ? "Remoto" : [vacante.ciudad, vacante.estado_mx].filter(Boolean).join(", ");
  const dias = diasRestantes(vacante.vence_en);
  return (
    <article
      aria-roledescription="diapositiva"
      aria-label={`${posicion} de ${total}`}
      className="group relative flex h-full flex-col rounded-2xl border border-linea bg-white p-5 transition hover:border-marca/40 hover:shadow-[0_8px_24px_rgba(18,18,43,0.06)]"
    >
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-pizarra">{vacante.empresa.nombre}</p>
          <h3 className="mt-0.5 line-clamp-2 text-[17px]! sm:text-[19px]! font-bold leading-snug text-tinta [font-family:var(--font-body)]">
            <Link
              href={`/vacantes/${vacante.id}`}
              className="focus:outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-marca"
            >
              {vacante.titulo}
            </Link>
          </h3>
        </div>
        <CircularMatchBadge porcentaje={vacante.coincidencia.porcentaje} />
      </div>

      {vacante.resumen ? <p className="mt-2 line-clamp-2 max-w-[640px] text-[13.5px] leading-relaxed text-pizarra sm:line-clamp-3 sm:text-[14px]">{vacante.resumen}</p> : null}

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="rounded-full bg-tinte px-2.5 py-1 text-[12px] font-semibold text-marca">{MODALIDAD_LABELS[vacante.modalidad]}</span>
        <span className="rounded-full bg-tinte px-2.5 py-1 text-[12px] font-semibold text-marca">{TIPO_VACANTE_LABELS[vacante.tipo]}</span>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4 text-[12.5px] text-pizarra">
        {lugar ? (
          <span className="inline-flex items-center gap-1">
            <MapPin size={14} aria-hidden="true" /> {lugar}
          </span>
        ) : null}
        {dias !== null && dias >= 0 ? (
          <span className={`inline-flex items-center gap-1 ${dias <= 5 ? "font-semibold text-[#B54708]" : ""}`}>
            <Clock size={14} aria-hidden="true" /> {dias === 0 ? "Vence hoy" : `Vence en ${dias} ${dias === 1 ? "día" : "días"}`}
          </span>
        ) : null}
        <span className="ml-auto inline-flex items-center gap-1 font-bold text-marca">
          Ver vacante <ArrowUpRight size={14} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
}

/**
 * Carrusel horizontal con una tarjeta a todo el ancho, para que cada vacante tenga toda la atención.
 * Se desliza con el dedo, con las flechas o con los indicadores.
 */
export function CarruselVacantes({ vacantes }: { vacantes: VacanteConCoincidencia[] }) {
  const pista = useRef<HTMLDivElement>(null);
  const idPista = useId();
  const [actual, setActual] = useState(0);
  const [porVista, setPorVista] = useState(1);
  const total = vacantes.length;
  const ultimo = Math.max(0, total - porVista);

  const medir = useCallback(() => {
    const el = pista.current;
    const primera = el?.firstElementChild as HTMLElement | null;
    if (!el || !primera) return;
    const paso = primera.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
    setPorVista(Math.max(1, Math.round(el.clientWidth / paso)));
    setActual(Math.round(el.scrollLeft / paso));
  }, []);

  useEffect(() => {
    const el = pista.current;
    if (!el) return;
    const alMover = () => requestAnimationFrame(medir);
    el.addEventListener("scroll", alMover, { passive: true });
    const ro = new ResizeObserver(alMover);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", alMover);
      ro.disconnect();
    };
  }, [medir]);

  const ir = (i: number) => {
    const el = pista.current;
    const destino = el?.children[Math.min(Math.max(i, 0), ultimo)] as HTMLElement | undefined;
    if (!el || !destino) return;
    el.scrollTo({ left: destino.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label="Vacantes recomendadas"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") ir(actual + 1);
        if (e.key === "ArrowLeft") ir(actual - 1);
      }}
    >
      <div
        id={idPista}
        ref={pista}
        className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {vacantes.map((v, i) => (
          <div key={v.id} className="w-full shrink-0 snap-start">
            <TarjetaVacante vacante={v} posicion={i + 1} total={total} />
          </div>
        ))}
      </div>

      {total > porVista ? (
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" role="group" aria-label="Elegir vacante">
            {Array.from({ length: ultimo + 1 }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Ir a la vacante ${i + 1}`}
                aria-current={i === actual ? "true" : undefined}
                onClick={() => ir(i)}
                className="grid h-6 min-w-6 place-items-center cursor-pointer"
              >
                <span className={`block h-2 rounded-full transition-all duration-300 ${i === actual ? "w-6 bg-marca" : "w-2 bg-marca/25 hover:bg-marca/50"}`} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              aria-controls={idPista}
              aria-label="Vacante anterior"
              disabled={actual <= 0}
              onClick={() => ir(actual - 1)}
              className="grid h-10 w-10 place-items-center rounded-full border border-linea bg-white text-tinta transition hover:border-marca/40 hover:text-marca disabled:opacity-35 disabled:hover:border-linea disabled:hover:text-tinta cursor-pointer disabled:cursor-default"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-controls={idPista}
              aria-label="Siguiente vacante"
              disabled={actual >= ultimo}
              onClick={() => ir(actual + 1)}
              className="grid h-10 w-10 place-items-center rounded-full border border-linea bg-white text-tinta transition hover:border-marca/40 hover:text-marca disabled:opacity-35 disabled:hover:border-linea disabled:hover:text-tinta cursor-pointer disabled:cursor-default"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function CarruselEsqueleto() {
  return (
    <div aria-hidden="true" className="flex gap-3 overflow-hidden">
      {[0].map((i) => (
        <div key={i} className="w-full shrink-0 rounded-2xl border border-linea p-5">
          <div className="flex items-start gap-4">
            <div className="flex-1 space-y-2.5">
              <div className="esqueleto h-3 w-1/3 rounded-full" />
              <div className="esqueleto h-4 w-4/5 rounded-full" />
            </div>
            <div className="esqueleto h-14 w-14 rounded-full" />
          </div>
          <div className="mt-4 space-y-2">
            <div className="esqueleto h-3 w-full rounded-full" />
            <div className="esqueleto h-3 w-2/3 rounded-full" />
          </div>
          <div className="mt-4 flex gap-1.5">
            <div className="esqueleto h-6 w-20 rounded-full" />
            <div className="esqueleto h-6 w-24 rounded-full" />
          </div>
          <div className="esqueleto mt-5 h-3 w-1/2 rounded-full" />
        </div>
      ))}
    </div>
  );
}
