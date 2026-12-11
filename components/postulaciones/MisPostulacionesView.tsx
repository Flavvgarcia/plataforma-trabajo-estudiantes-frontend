"use client";

import { Mail, RefreshCw, Send } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  fechaCorta,
  listarInvitaciones,
  listarPostulaciones,
  type InvitacionItem,
  type PostulacionItem,
} from "./servicio";

type Datos = { postulaciones: PostulacionItem[]; invitaciones: InvitacionItem[] };
type Estado = { cargando: true } | { cargando: false; error: string } | { cargando: false; datos: Datos };

const ESTADO_VACANTE: Record<PostulacionItem["estado_vacante"], string> = {
  vigente: "Vigente",
  vencida: "Vencida",
  retirada: "Retirada por la empresa",
};

export function MisPostulacionesView() {
  const [estado, setEstado] = useState<Estado>({ cargando: true });
  const [verRetiradas, setVerRetiradas] = useState(false);

  const cargar = useCallback(async () => {
    setEstado({ cargando: true });
    try {
      const [postulaciones, invitaciones] = await Promise.all([listarPostulaciones(), listarInvitaciones()]);
      setEstado({ cargando: false, datos: { postulaciones, invitaciones } });
    } catch (e) {
      setEstado({ cargando: false, error: e instanceof Error ? e.message : "No se pudieron cargar tus postulaciones." });
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void cargar(), 0);
    return () => clearTimeout(t);
  }, [cargar]);

  const datos = "datos" in estado ? estado.datos : null;
  const enviadas = datos?.postulaciones.filter((p) => p.estado === "enviada") ?? [];
  const retiradas = datos?.postulaciones.filter((p) => p.estado === "retirada") ?? [];
  const lista = verRetiradas ? retiradas : enviadas;

  return (
    <div className="mx-auto flex w-full max-w-[920px] flex-col gap-5 py-2">
      <header>
        <h1 className="text-[24px]! font-extrabold leading-tight tracking-[-0.02em] sm:text-[28px]!">Mis postulaciones</h1>
        <p className="mt-1 text-[14px] text-pizarra">Las vacantes a las que te postulaste desde Talented y las invitaciones que te mandaron las empresas.</p>
      </header>

      {"error" in estado ? (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-[#FECDCA] bg-[#FEF3F2] p-4 sm:flex-row sm:items-center">
          <p className="flex-1 text-[13.5px] font-semibold text-[#7A271A]">{estado.error}</p>
          <button type="button" onClick={() => void cargar()} className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-linea bg-white px-3.5 text-[13px] font-bold hover:bg-tinte">
            <RefreshCw size={14} aria-hidden="true" /> Reintentar
          </button>
        </div>
      ) : null}

      {datos && datos.invitaciones.length > 0 ? (
        <section aria-labelledby="invitaciones-titulo" className="rounded-3xl border border-linea bg-white p-5 sm:p-6">
          <h2 id="invitaciones-titulo" className="mb-3 text-[17px]! font-bold">Invitaciones</h2>
          <ul className="flex flex-col gap-2.5">
            {datos.invitaciones.map((i) => (
              <li key={i.id}>
                <Link href={`/vacantes/${i.vacante_id}`} className="flex gap-3 rounded-2xl border border-linea p-4 transition-colors hover:border-marca/40">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-tinte text-marca"><Mail size={16} aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[14.5px] font-bold">{i.titulo}</span>
                      {!i.vista_en ? <span className="rounded-full bg-marca px-2 py-0.5 text-[11px] font-bold text-white">Nueva</span> : null}
                    </span>
                    <span className="block text-[13px] text-pizarra">{i.empresa} te invitó el {fechaCorta(i.creada_en)}</span>
                    {i.mensaje ? <span className="mt-1.5 line-clamp-2 block text-[13px] text-tinta">{i.mensaje}</span> : null}
                    <span className="mt-2 inline-block text-[12.5px] font-bold text-marca">
                      {i.postulado ? "Ya te postulaste" : i.estado_vacante === "vigente" ? "Ver vacante y postularme" : "La vacante ya cerró"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="postulaciones-titulo" aria-busy={estado.cargando} className="rounded-3xl border border-linea bg-white p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="postulaciones-titulo" className="text-[17px]! font-bold">Postulaciones</h2>
          {retiradas.length > 0 ? (
            <div role="tablist" aria-label="Filtrar postulaciones" className="inline-flex rounded-xl bg-fondo p-1 text-[13px] font-bold">
              {[
                { valor: false, texto: `Enviadas (${enviadas.length})` },
                { valor: true, texto: `Retiradas (${retiradas.length})` },
              ].map((t) => (
                <button key={t.texto} type="button" role="tab" aria-selected={verRetiradas === t.valor} onClick={() => setVerRetiradas(t.valor)} className={`cursor-pointer rounded-lg px-3 py-1.5 ${verRetiradas === t.valor ? "bg-white text-tinta shadow-sm" : "text-pizarra"}`}>
                  {t.texto}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {estado.cargando ? (
          <ul aria-hidden="true" className="flex flex-col gap-2.5">
            {[0, 1, 2].map((n) => (
              <li key={n} className="rounded-2xl border border-linea p-4">
                <div className="esqueleto h-4 w-56 max-w-full rounded-full" />
                <div className="esqueleto mt-2 h-3.5 w-40 rounded-full" />
              </li>
            ))}
          </ul>
        ) : datos && lista.length === 0 ? (
          <div className="rounded-2xl bg-fondo p-5 text-center">
            <Send size={20} aria-hidden="true" className="mx-auto text-marca" />
            <p className="mt-2 text-[14px] font-bold">Aún no te postulas a ninguna vacante</p>
            <p className="mx-auto mt-1 max-w-[420px] text-[13px] text-pizarra">Cuando des clic en «Postularme» en una vacante, la verás aquí y la empresa te verá como postulado.</p>
            <Link href="/vacantes" className="mt-3 inline-flex min-h-[38px] items-center rounded-xl bg-marca px-4 text-[13px] font-bold text-white hover:bg-marca-oscuro">Buscar vacantes</Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {lista.map((p) => (
              <li key={p.vacante_id}>
                <Link href={`/vacantes/${p.vacante_id}`} className="flex items-center gap-3 rounded-2xl border border-linea p-4 transition-colors hover:border-marca/40">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-bold">{p.titulo}</span>
                    <span className="block text-[13px] text-pizarra">
                      {p.empresa} · {p.estado === "enviada" ? "Te postulaste" : "La retiraste"} el {fechaCorta(p.estado === "enviada" ? p.creada_en : p.actualizada_en)}
                    </span>
                    <span className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[11.5px] font-bold ${p.estado_vacante === "vigente" ? "bg-[#ECFDF3] text-[#067647]" : "bg-fondo text-pizarra"}`}>
                      {ESTADO_VACANTE[p.estado_vacante]}
                    </span>
                  </span>
                  {p.porcentaje !== null ? (
                    <span className="shrink-0 text-right">
                      <span className="block text-[18px] font-extrabold text-marca">{Math.round(p.porcentaje)} %</span>
                      <span className="block text-[11px] text-pizarra">coincidencia</span>
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
