"use client";

import { ArrowRight, BadgeCheck, BriefcaseBusiness, Building2, Clock, Star, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { listarCandidatos, type ListaCandidatos } from "@/components/empresa/candidatos/candidatosService";
import { listarEmpresaVacantes } from "@/components/empresa/vacantes/empresaVacantesService";
import type { EmpresaVacante } from "@/components/empresa/vacantes/modelo";
import { PasosAvance } from "@/components/ui/PasosAvance";
import { apiJson } from "@/lib/api";

interface PerfilEmpresa {
  nombre: string;
  sector: string | null;
  ubicacion: string | null;
  descripcion: string | null;
  logo_url: string | null;
  verificada: boolean;
}

type Estado<T> = { cargando: true } | { cargando: false; datos: T | null };

/** Lo que le falta al perfil para que los estudiantes lo vean completo. */
function faltantesPerfil(p: PerfilEmpresa): string[] {
  return [
    !p.logo_url && "logo",
    !p.sector && "sector",
    !p.ubicacion && "ubicación",
    !p.descripcion?.trim() && "descripción",
  ].filter(Boolean) as string[];
}

export function EmpresaHomeView() {
  const [perfil, setPerfil] = useState<Estado<PerfilEmpresa>>({ cargando: true });
  const [vacantes, setVacantes] = useState<Estado<EmpresaVacante[]>>({ cargando: true });
  const [candidatos, setCandidatos] = useState<Estado<ListaCandidatos>>({ cargando: true });

  useEffect(() => {
    let vigente = true;
    apiJson<PerfilEmpresa>("/empresa/perfil")
      .then((d) => vigente && setPerfil({ cargando: false, datos: d }))
      .catch(() => vigente && setPerfil({ cargando: false, datos: null }));
    listarEmpresaVacantes()
      .then((d) => vigente && setVacantes({ cargando: false, datos: d }))
      .catch(() => vigente && setVacantes({ cargando: false, datos: null }));
    listarCandidatos()
      .then((d) => vigente && setCandidatos({ cargando: false, datos: d }))
      .catch(() => vigente && setCandidatos({ cargando: false, datos: null }));
    return () => {
      vigente = false;
    };
  }, []);

  const p = perfil.cargando ? null : perfil.datos;
  const faltan = p ? faltantesPerfil(p) : [];
  const activas = vacantes.cargando ? 0 : (vacantes.datos ?? []).filter((v) => v.estado === "vigente").length;
  const lista = candidatos.cargando ? null : candidatos.datos;
  const sinRevisar = lista?.conteo.nuevo ?? 0;

  const pasos = [
    {
      titulo: "Completa tu perfil",
      texto: "Logo, sector, ubicación y descripción: es lo primero que ven los estudiantes.",
      href: "/empresa/perfil-empresa",
      accion: "Editar perfil",
      Icono: Building2,
      listo: Boolean(p) && faltan.length === 0,
      cargando: perfil.cargando,
      detalle: p ? (faltan.length ? `Falta: ${faltan.join(", ")}` : "Perfil completo") : undefined,
    },
    {
      titulo: "Publica una vacante",
      texto: "Prácticas, residencia o primer empleo. Talented calcula quién coincide.",
      href: activas ? "/empresa/vacantes" : "/empresa/vacantes/nueva",
      accion: activas ? "Ver vacantes" : "Publicar vacante",
      Icono: BriefcaseBusiness,
      listo: activas > 0,
      cargando: vacantes.cargando,
      detalle: vacantes.cargando ? undefined : activas ? `${activas} ${activas === 1 ? "vacante activa" : "vacantes activas"}` : "Sin vacantes activas",
    },
    {
      titulo: "Revisa a tus candidatos",
      texto: "Guarda o descarta a los estudiantes que coinciden con tus vacantes.",
      href: "/empresa/candidatos",
      accion: "Ver candidatos",
      Icono: Users,
      listo: Boolean(lista && lista.total > 0 && sinRevisar === 0),
      cargando: candidatos.cargando,
      detalle: lista
        ? lista.total === 0
          ? "Aún no hay candidatos"
          : sinRevisar
            ? `${sinRevisar} sin revisar`
            : "Todos revisados"
        : undefined,
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-[920px] flex-col gap-5 py-2">
      <section aria-labelledby="empresa-saludo" className="rounded-3xl border border-linea bg-white p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="min-w-0 max-w-[560px]">
            {perfil.cargando ? (
              <>
                <div id="empresa-saludo" aria-hidden="true" className="esqueleto h-8 w-64 max-w-full rounded-lg" />
                <div aria-hidden="true" className="esqueleto mt-3 h-4 w-48 rounded-full" />
              </>
            ) : (
              <>
                <h1 id="empresa-saludo" className="flex flex-wrap items-center gap-2 text-[24px] leading-[1.2] font-extrabold tracking-[-0.02em] text-tinta sm:text-[28px]">
                  {p?.nombre ? `Hola, ${p.nombre}` : "Tu espacio de empresa"}
                </h1>
                {p ? (
                  p.verificada ? (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#15803D]">
                      <BadgeCheck size={16} aria-hidden="true" /> Empresa verificada
                    </p>
                  ) : (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#B54708]">
                      <Clock size={15} aria-hidden="true" /> Verificación pendiente: el equipo de Talented está revisando tu perfil.
                    </p>
                  )
                ) : (
                  <p className="mt-1.5 text-[14px] text-pizarra">Publica vacantes y revisa a los estudiantes que coinciden con ellas.</p>
                )}
              </>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Link
              href="/empresa/vacantes/nueva"
              className="inline-flex h-[42px] items-center justify-center gap-2 rounded-xl bg-marca px-4 text-[13px] font-bold text-white transition-colors hover:bg-marca-oscuro"
            >
              <span>Nueva vacante</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href="/empresa/resumen"
              className="inline-flex h-[42px] items-center justify-center rounded-xl border border-linea bg-white px-4 text-[13px] font-bold text-tinta transition-colors hover:bg-fondo"
            >
              Ver resumen
            </Link>
          </div>
        </div>
      </section>

      <PasosAvance
        titulo="Tus siguientes pasos"
        pasos={pasos}
        completo={{
          titulo: "Todo al día.",
          texto: "Tu perfil está completo, tienes vacantes activas y revisaste a todos tus candidatos.",
        }}
      />

      <section className="flex flex-col justify-between gap-3 rounded-2xl border border-linea bg-white px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-fondo text-marca">
            <Star aria-hidden="true" className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[14px] font-bold text-tinta">
              Reseñas y reputación de tu empresa
            </p>
            <p className="text-[12px] text-pizarra">
              Consulta las calificaciones y comentarios enviados por estudiantes.
            </p>
          </div>
        </div>
        <Link
          href="/empresa/resenas"
          className="inline-flex h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-linea px-3.5 text-[13px] font-bold text-tinta transition-colors hover:bg-tinte hover:text-marca"
        >
          <span>Ver reseñas</span>
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}