"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import NuevaResenaForm from "./NuevaResenaForm";
import { mensajeError, obtenerDetalleEmpresa, type DetalleEmpresa } from "../data/empresasService";

interface Estado {
  cargado: boolean;
  datos: DetalleEmpresa | null;
  error: string;
}

const volver =
  "inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-bold text-marca hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca";

export default function NuevaResenaView({ id }: { id: string }) {
  const [estado, setEstado] = useState<Estado>({ cargado: false, datos: null, error: "" });

  useEffect(() => {
    const control = new AbortController();
    obtenerDetalleEmpresa(id, control.signal)
      .then((datos) => setEstado({ cargado: true, datos, error: "" }))
      .catch((error: unknown) => {
        if (control.signal.aborted) return;
        setEstado({ cargado: true, datos: null, error: mensajeError(error) });
      });
    return () => control.abort();
  }, [id]);

  const { cargado, datos, error } = estado;

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
      <Link href={`/empresas/${id}`} className={volver}>
        <ArrowLeft size={16} aria-hidden="true" />
        {datos?.empresa.nombre ?? "Empresa"}
      </Link>

      <h1 className="mt-2 text-3xl font-bold text-tinta [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
        Reseñar empresa
      </h1>
      <p className="mt-2 text-[15px] text-pizarra">
        Comparte tu experiencia para ayudar a otros estudiantes.
      </p>

      <div className="mt-8 max-w-2xl">
        {!cargado && (
          <p className="rounded-2xl border border-linea bg-white p-6 text-[15px] text-pizarra" aria-busy>
            Cargando…
          </p>
        )}
        {cargado && error && (
          <p role="alert" className="rounded-xl bg-[#FDECEC] px-4 py-3 text-[14px] text-[#B42318]">
            {error}
          </p>
        )}
        {cargado && !error && !datos && (
          <p className="rounded-2xl border border-linea bg-white p-6 text-[15px] text-pizarra">
            Esta empresa no existe o ya no está activa.
          </p>
        )}
        {datos?.yaResenada && (
          <p className="rounded-2xl border border-linea bg-white p-6 text-[15px] text-pizarra">
            Ya dejaste tu reseña de {datos.empresa.nombre}. Solo se permite una reseña por empresa.
          </p>
        )}
        {datos && !datos.yaResenada && <NuevaResenaForm empresa={datos.empresa} />}
      </div>
    </div>
  );
}
