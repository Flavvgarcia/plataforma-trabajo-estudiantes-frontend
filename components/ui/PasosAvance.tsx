import { ArrowRight, Check, type LucideIcon } from "lucide-react";
import Link from "next/link";

export interface PasoAvance {
  titulo: string;
  texto: string;
  href: string;
  accion: string;
  Icono: LucideIcon;
  listo: boolean;
  cargando: boolean;
  /** Dato real que acompaña al paso, por ejemplo «3 sin revisar». */
  detalle?: string;
}

interface Props {
  titulo: string;
  pasos: PasoAvance[];
  /** Texto cuando todo está listo; los pasos se reducen a este aviso. */
  completo: { titulo: string; texto: string };
  /** Texto del contador, por ejemplo «listos» o «al día». */
  etiquetaContador?: string;
  /** Etiqueta de la tarjeta cuando no está lista (por defecto «PASO n»). */
  etiquetaPendiente?: (indice: number) => string;
  etiquetaListo?: string;
}

/**
 * Tarjetas de pasos con su estado real (listo o pendiente), contador y esqueletos mientras carga.
 * Cuando todo está listo se reducen a un solo aviso para no ocupar pantalla.
 */
export function PasosAvance({
  titulo,
  pasos,
  completo,
  etiquetaContador = "listos",
  etiquetaPendiente = (i) => `PASO ${i + 1}`,
  etiquetaListo = "LISTO",
}: Props) {
  const cargando = pasos.some((p) => p.cargando);
  const hechos = pasos.filter((p) => p.listo).length;

  if (!cargando && hechos === pasos.length) {
    return (
      <section aria-label={titulo} className="flex items-center gap-3 rounded-2xl border border-[#ABEFC6] bg-[#F6FEF9] px-5 py-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DCFAE6] text-[#067647]">
          <Check aria-hidden="true" className="h-[18px] w-[18px]" />
        </span>
        <p className="flex-1 text-[13.5px] text-[#05603A]">
          <strong>{completo.titulo}</strong> {completo.texto}
        </p>
      </section>
    );
  }

  return (
    <section aria-labelledby="pasos-avance-titulo">
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <h2 id="pasos-avance-titulo" className="text-[17px] font-bold">
          {titulo}
        </h2>
        {cargando ? (
          <span aria-hidden="true" className="esqueleto h-5 w-24 rounded-full" />
        ) : (
          <span className="rounded-full bg-tinte px-2.5 py-1 text-[12px] font-bold text-marca">
            {hechos} de {pasos.length} {etiquetaContador}
          </span>
        )}
      </div>
      <ol className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {pasos.map(({ titulo: t, texto, href, accion, Icono, listo, cargando: c, detalle }, i) => (
          <li key={t}>
            <Link
              href={href}
              className={`group flex h-full flex-col rounded-2xl border p-5 transition-colors ${
                listo ? "border-[#ABEFC6] bg-[#F6FEF9]" : "border-linea bg-white hover:border-marca/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    listo ? "bg-[#DCFAE6] text-[#067647]" : "bg-tinte text-marca"
                  }`}
                >
                  {listo ? <Check aria-hidden="true" className="h-4 w-4" /> : <Icono aria-hidden="true" className="h-4 w-4" />}
                </span>
                {c ? (
                  <span aria-hidden="true" className="esqueleto h-4 w-14 rounded-full" />
                ) : (
                  <span className={`text-[11.5px] font-extrabold tracking-wider ${listo ? "text-[#067647]" : "text-[#6B6A8A]"}`}>
                    {listo ? etiquetaListo : etiquetaPendiente(i)}
                  </span>
                )}
              </div>
              <h3 className="mt-4 text-[15.5px] font-bold [font-family:var(--font-body)]">{t}</h3>
              <p className="mt-1 flex-1 text-[13px] leading-[1.5] text-pizarra">{texto}</p>
              {c ? (
                <span aria-hidden="true" className="esqueleto mt-3 h-4 w-28 rounded-full" />
              ) : detalle ? (
                <p className={`mt-3 text-[13px] font-bold ${listo ? "text-[#067647]" : "text-[#B54708]"}`}>{detalle}</p>
              ) : null}
              <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-bold text-marca">
                {listo ? "Revisar" : accion}
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
