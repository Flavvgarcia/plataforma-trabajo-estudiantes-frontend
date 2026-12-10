"use client";

import { useEffect, useState } from "react";
import { FormularioEsqueleto } from "./Esqueletos";
import NuevaResenaForm from "./NuevaResenaForm";
import { mensajeError, obtenerDetalleEmpresa, type DetalleEmpresa } from "../data/empresasService";

interface Estado {
  cargado: boolean;
  datos: DetalleEmpresa | null;
  error: string;
}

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
    <div className="mx-auto w-full max-w-2xl py-2 lg:py-4">
      <h1 className="text-[24px]! font-bold tracking-tight text-tinta sm:text-[28px]!">
        {cargado ? (datos ? `Reseñar ${datos.empresa.nombre}` : "Reseñar empresa") : <span aria-hidden="true" className="esqueleto inline-block h-7 w-64 max-w-full rounded-lg align-middle" />}
      </h1>
      <p className="mt-1 text-[14px] text-pizarra">
        Comparte tu experiencia para ayudar a otros estudiantes.
      </p>

      <div className="mt-6">
        {!cargado && (
          <>
            <span className="sr-only" role="status">Cargando…</span>
            <FormularioEsqueleto />
          </>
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
