"use client";

import { ArrowRight, Building2, Check, FileText, GraduationCap, Mail, RefreshCw, Search, UserRound } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { fetchRecomendadas } from "@/components/vacantes/data/vacantesService";
import type { VacanteConCoincidencia } from "@/components/vacantes/data/types";
import { apiJson } from "@/lib/api";
import { useSesion } from "@/lib/api/useSesion";
import { listarInvitaciones, type InvitacionItem } from "@/components/postulaciones/servicio";
import { CarruselEsqueleto, CarruselVacantes } from "./CarruselVacantes";

interface PerfilResumen {
  carrera: string | null;
  institucion: string | null;
  semestre: number | null;
  es_egresado: boolean;
  habilidades: unknown[];
  insignias: unknown[];
}

type Estado<T> = { cargando: true } | { cargando: false; datos: T | null };

const MINIMO = 40;

export function StudentHomeView() {
  const sesion = useSesion();
  const nombre = sesion?.cuenta.nombre?.trim().split(/\s+/)[0] ?? "";
  const [perfil, setPerfil] = useState<Estado<PerfilResumen>>({ cargando: true });
  const [cvs, setCvs] = useState<Estado<number>>({ cargando: true });
  const [recomendadas, setRecomendadas] = useState<Estado<VacanteConCoincidencia[]>>({ cargando: true });
  const [invitaciones, setInvitaciones] = useState<InvitacionItem[]>([]);

  const cargarRecomendadas = useCallback(async () => {
    setRecomendadas({ cargando: true });
    try {
      setRecomendadas({ cargando: false, datos: await fetchRecomendadas(8, MINIMO) });
    } catch {
      setRecomendadas({ cargando: false, datos: null });
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    apiJson<PerfilResumen>("/perfil")
      .then((d) => vigente && setPerfil({ cargando: false, datos: d }))
      .catch(() => vigente && setPerfil({ cargando: false, datos: null }));
    apiJson<unknown[]>("/cv-adaptados")
      .then((d) => vigente && setCvs({ cargando: false, datos: d.length }))
      .catch(() => vigente && setCvs({ cargando: false, datos: null }));
    listarInvitaciones()
      .then((d) => vigente && setInvitaciones(d.filter((i) => !i.postulado && i.estado_vacante === "vigente")))
      .catch(() => undefined);
    const t = setTimeout(() => void cargarRecomendadas(), 0);
    return () => {
      vigente = false;
      clearTimeout(t);
    };
  }, [cargarRecomendadas]);

  const p = perfil.cargando ? null : perfil.datos;
  const detalle = p
    ? [p.carrera, p.es_egresado ? "Egresado" : p.semestre ? `${p.semestre}.º semestre` : null, p.institucion].filter(Boolean).join(" · ")
    : "";

  const pasos = [
    {
      titulo: "Completa tu perfil",
      texto: "Carrera y al menos 3 habilidades, o sube tu CV y lo llenamos por ti.",
      href: "/mi-perfil",
      accion: "Ir a mi perfil",
      Icono: UserRound,
      listo: Boolean(p?.carrera && p.habilidades.length >= 3),
      cargando: perfil.cargando,
    },
    {
      titulo: "Cierra una brecha",
      texto: "Toma un curso corto de lo que te falta y gana una insignia verificable.",
      href: "/mis-cursos",
      accion: "Ver cursos",
      Icono: GraduationCap,
      listo: Boolean(p && p.insignias.length > 0),
      cargando: perfil.cargando,
    },
    {
      titulo: "Adapta tu CV",
      texto: "Genera un CV a la medida de la vacante que te interesa.",
      href: "/mis-cvs",
      accion: "Ir a Mis CVs",
      Icono: FileText,
      listo: !cvs.cargando && (cvs.datos ?? 0) > 0,
      cargando: cvs.cargando,
    },
  ];
  const hechos = pasos.filter((x) => x.listo).length;
  const cargandoPasos = pasos.some((x) => x.cargando);

  return (
    <div className="mx-auto flex w-full max-w-[920px] flex-col gap-5 py-2">
      {/* Bienvenida */}
      <section aria-labelledby="saludo" className="rounded-3xl border border-linea bg-white p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="min-w-0 max-w-[560px]">
            {sesion ? (
              <h1 id="saludo" className="text-[24px]! font-extrabold leading-tight tracking-[-0.02em] sm:text-[28px]!">
                {nombre ? `Hola, ${nombre}` : "Hola"} <span aria-hidden="true">👋</span>
              </h1>
            ) : (
              <div id="saludo" aria-hidden="true" className="esqueleto h-8 w-48 rounded-lg" />
            )}
            <div className="mt-2 min-h-[22px]">
              {perfil.cargando ? (
                <div aria-hidden="true" className="esqueleto mt-1 h-4 w-72 max-w-full rounded-full" />
              ) : detalle ? (
                <p className="text-[14px] leading-[1.55] text-pizarra">{detalle}</p>
              ) : (
                <p className="text-[14px] leading-[1.55] text-pizarra">Agrega tu carrera para que te mostremos vacantes que sí van contigo.</p>
              )}
            </div>
          </div>
          <Link
            href="/vacantes"
            className="inline-flex h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-marca px-5 text-[14px] font-bold text-white transition-colors hover:bg-marca-oscuro"
          >
            <Search aria-hidden="true" className="h-4 w-4" />
            Buscar vacantes
          </Link>
        </div>
      </section>

      {/* Invitaciones de empresas que aún no responde (solo si hay) */}
      {invitaciones.length > 0 ? (
        <section aria-label="Invitaciones de empresas" className="flex flex-col gap-3 rounded-2xl border border-marca/30 bg-tinte px-5 py-4 sm:flex-row sm:items-center">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-marca">
            <Mail aria-hidden="true" className="h-[18px] w-[18px]" />
          </span>
          <p className="flex-1 text-[13.5px] text-tinta">
            {invitaciones.length === 1 ? (
              <><strong>{invitaciones[0].empresa}</strong> te invitó a postularte a <strong>{invitaciones[0].titulo}</strong>.</>
            ) : (
              <>Tienes <strong>{invitaciones.length} invitaciones</strong> de empresas para postularte a sus vacantes.</>
            )}
          </p>
          <Link
            href={invitaciones.length === 1 ? `/vacantes/${invitaciones[0].vacante_id}` : "/mis-postulaciones"}
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-marca px-4 text-[13px] font-bold text-white hover:bg-marca-oscuro"
          >
            {invitaciones.length === 1 ? "Ver vacante" : "Ver invitaciones"} <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </section>
      ) : null}

      {/* Vacantes para ti */}
      <section aria-labelledby="recomendadas-titulo" aria-busy={recomendadas.cargando} className="rounded-3xl border border-linea bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 id="recomendadas-titulo" className="text-[17px]! font-bold">Vacantes para ti</h2>
            <p className="text-[13px] text-pizarra">Las que más coinciden con tu perfil.</p>
          </div>
          <Link href="/vacantes" className="shrink-0 text-[13px] font-bold text-marca hover:underline">Ver todas</Link>
        </div>

        {recomendadas.cargando ? (
          <>
            <span className="sr-only" role="status">Cargando vacantes recomendadas…</span>
            <CarruselEsqueleto />
          </>
        ) : recomendadas.datos === null ? (
          <div className="flex flex-col items-start gap-3 rounded-2xl bg-fondo p-4 sm:flex-row sm:items-center">
            <p className="flex-1 text-[13.5px] text-pizarra">No pudimos cargar tus recomendaciones.</p>
            <button type="button" onClick={() => void cargarRecomendadas()} className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-linea bg-white px-3.5 text-[13px] font-bold hover:bg-tinte cursor-pointer">
              <RefreshCw size={14} aria-hidden="true" /> Reintentar
            </button>
          </div>
        ) : recomendadas.datos.length > 0 ? (
          <CarruselVacantes vacantes={recomendadas.datos} />
        ) : (
          <div className="rounded-2xl bg-fondo p-5 text-center">
            <p className="text-[14px] font-bold">Aún no hay vacantes que coincidan al menos {MINIMO} %</p>
            <p className="mx-auto mt-1 max-w-[420px] text-[13px] text-pizarra">Entre más completo esté tu perfil, mejores coincidencias encontramos. Agrega habilidades o sube tu CV.</p>
            <Link href="/mi-perfil" className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-marca px-4 text-[13px] font-bold text-white hover:bg-marca-oscuro">Completar perfil</Link>
          </div>
        )}
      </section>

      {/* Siguientes pasos con avance real; al completarlos se reducen a un aviso */}
      {!cargandoPasos && hechos === pasos.length ? (
        <section aria-label="Tus siguientes pasos" className="flex items-center gap-3 rounded-2xl border border-[#ABEFC6] bg-[#F6FEF9] px-5 py-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DCFAE6] text-[#067647]">
            <Check aria-hidden="true" className="h-[18px] w-[18px]" />
          </span>
          <p className="flex-1 text-[13.5px] text-[#05603A]">
            <strong>Completaste tus primeros pasos.</strong> Sigue cerrando brechas para subir tu coincidencia con más vacantes.
          </p>
        </section>
      ) : (
      <section aria-labelledby="pasos-titulo">
        <div className="mb-3 flex items-center justify-between gap-3 px-1">
          <h2 id="pasos-titulo" className="text-[17px]! font-bold">Tus siguientes pasos</h2>
          {cargandoPasos ? (
            <span aria-hidden="true" className="esqueleto h-5 w-24 rounded-full" />
          ) : (
            <span className="rounded-full bg-tinte px-2.5 py-1 text-[12px] font-bold text-marca">{hechos} de {pasos.length} listos</span>
          )}
        </div>
        <ol className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {pasos.map(({ titulo, texto, href, accion, Icono, listo, cargando }, i) => (
            <li key={titulo}>
              <Link
                href={href}
                className={`group flex h-full flex-col rounded-2xl border p-5 transition-colors ${listo ? "border-[#ABEFC6] bg-[#F6FEF9]" : "border-linea bg-white hover:border-marca/40"}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${listo ? "bg-[#DCFAE6] text-[#067647]" : "bg-tinte text-marca"}`}>
                    {listo ? <Check aria-hidden="true" className="h-4 w-4" /> : <Icono aria-hidden="true" className="h-4 w-4" />}
                  </span>
                  {cargando ? (
                    <span aria-hidden="true" className="esqueleto h-4 w-14 rounded-full" />
                  ) : (
                    <span className={`text-[11.5px] font-extrabold tracking-wider ${listo ? "text-[#067647]" : "text-[#6B6A8A]"}`}>
                      {listo ? "LISTO" : `PASO ${i + 1}`}
                    </span>
                  )}
                </div>
                <h3 className="mt-4 text-[15.5px]! font-bold [font-family:var(--font-body)]">{titulo}</h3>
                <p className="mt-1 flex-1 text-[13px] leading-[1.5] text-pizarra">{texto}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-bold text-marca">
                  {listo ? "Revisar" : accion}
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
      )}

      {/* Empresas */}
      <Link
        href="/empresas"
        className="group flex items-center gap-3 rounded-2xl border border-linea bg-white px-5 py-4 transition-colors hover:border-marca/40"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tinte text-marca">
          <Building2 aria-hidden="true" className="h-[18px] w-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-bold">Conoce a las empresas antes de aplicar</span>
          <span className="block text-[12.5px] text-pizarra">Reseñas verificadas de estudiantes que pasaron por sus procesos.</span>
        </span>
        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-marca transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}
