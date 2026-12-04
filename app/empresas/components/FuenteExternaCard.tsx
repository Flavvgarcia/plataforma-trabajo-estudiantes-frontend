import { ExternalLink, Star } from "lucide-react";
import type { FuenteExterna } from "../data/empresas";

export default function FuenteExternaCard({
  fuente,
}: {
  fuente: FuenteExterna;
}) {
  return (
    <section className="rounded-2xl border border-dashed border-[#C9C7DD] bg-white/60 p-6">
      <h2 className="text-lg font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
        Fuentes externas
      </h2>
      <p className="mt-2 text-[13px] text-[#4A4A68]">
        No cuentan en el puntaje de Talented.
      </p>
      <p className="mt-4 text-sm font-bold">
        <a
          href={fuente.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[#3730A3] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
        >
          {fuente.nombre}: {fuente.rating.toFixed(1)}
          <Star
            size={14}
            fill="currentColor"
            aria-label="estrellas"
            className="text-[#B45309]"
          />
          · Ver fuente
          <ExternalLink size={14} aria-hidden="true" />
          <span className="sr-only">(se abre en una pestaña nueva)</span>
        </a>
      </p>
    </section>
  );
}
