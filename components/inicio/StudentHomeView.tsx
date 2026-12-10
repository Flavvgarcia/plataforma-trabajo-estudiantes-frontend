"use client";

import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  FileText,
  GraduationCap,
  Sparkles,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { VacanteCard } from "@/components/vacantes/VacanteCard";
import { fetchRecomendadas } from "@/components/vacantes/data/vacantesService";
import type { VacanteConCoincidencia } from "@/components/vacantes/data/types";
import { apiJson } from "@/lib/api";
import { useSesion } from "@/lib/api/useSesion";

interface PerfilResumen {
  carrera?: string | null;
  institucion?: string | null;
  porcentaje_completado?: number | null;
}

const FLOW_STEPS = [
  {
    step: "01",
    title: "Completa tu perfil",
    description: "Agrega tu carrera, semestre y habilidades clave.",
    href: "/mi-perfil",
    cta: "Editar perfil",
    Icon: UserRound,
  },
  {
    step: "02",
    title: "Prepara tu CV",
    description: "Genera o adapta tu currículum según cada puesto.",
    href: "/mis-cvs",
    cta: "Ir a Mis CVs",
    Icon: FileText,
  },
  {
    step: "03",
    title: "Postúlate y opina",
    description: "Explora vacantes activas y reseñas de empresas.",
    href: "/vacantes",
    cta: "Ver vacantes",
    Icon: BriefcaseBusiness,
  },
];

export function StudentHomeView() {
  const sesion = useSesion();
  const displayName = sesion?.cuenta.nombre?.trim().split(/\s+/)[0] ?? "";
  const [perfil, setPerfil] = useState<PerfilResumen | null>(null);
  const [recomendadas, setRecomendadas] = useState<VacanteConCoincidencia[] | null>(null);
  const [errorRecomendadas, setErrorRecomendadas] = useState(false);

  useEffect(() => {
    let vigente = true;
    apiJson<PerfilResumen>("/perfil")
      .then((data) => {
        if (vigente) setPerfil(data);
      })
      .catch(() => {
        // El saludo funciona sin el perfil.
      });
    fetchRecomendadas(3)
      .then((data) => {
        if (vigente) setRecomendadas(data);
      })
      .catch(() => {
        if (vigente) setErrorRecomendadas(true);
      });
    return () => {
      vigente = false;
    };
  }, []);

  const hasAcademicData = Boolean(perfil?.carrera || perfil?.institucion);

  return (
    <div className="mx-auto flex w-full max-w-[920px] flex-col gap-5 py-2">
      {/* Cabecera minimalista de bienvenida */}
      <section className="rounded-2xl border border-[#E4E3F1] bg-white p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-[540px]">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEEDFC] px-3 py-1 text-[12px] font-bold text-[#3730A3]">
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
              Bienvenido a Talented
            </div>

            <h1 className="mt-3 text-[24px] leading-[1.2] font-extrabold tracking-[-0.02em] text-[#12122B] sm:text-[28px]">
              {displayName ? `Hola, ${displayName}` : "Tu espacio profesional"}
            </h1>

            <p className="mt-1.5 text-[14px] leading-[1.55] text-[#4A4A68]">
              {hasAcademicData
                ? `${[perfil?.carrera, perfil?.institucion].filter(Boolean).join(" · ")}. Continúa tu proceso desde aquí.`
                : "Configura tu perfil académico en un minuto para recibir mejores coincidencias de vacantes."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/mi-perfil"
              className="inline-flex h-[42px] items-center justify-center gap-2 rounded-xl bg-[#3730A3] px-4 text-[13px] font-bold text-white transition-colors hover:bg-[#2E2785]"
            >
              <GraduationCap aria-hidden="true" className="h-4 w-4" />
              {hasAcademicData ? "Mi perfil" : "Completar perfil"}
            </Link>
            <Link
              href="/vacantes"
              className="inline-flex h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#E4E3F1] bg-white px-4 text-[13px] font-bold text-[#12122B] transition-colors hover:bg-[#F7F6FC]"
            >
              <span>Explorar vacantes</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Vacantes con mayor coincidencia */}
      <section aria-labelledby="recomendadas-titulo" className="rounded-2xl border border-[#E4E3F1] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id="recomendadas-titulo" className="text-[16px] font-bold text-[#12122B]">
            Vacantes para ti
          </h2>
          <Link href="/vacantes" className="text-[13px] font-bold text-[#3730A3] hover:underline">
            Ver todas
          </Link>
        </div>
        {recomendadas === null && !errorRecomendadas ? (
          <div className="mt-3 space-y-3" aria-busy="true">
            {[0, 1].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#F7F6FC]" />
            ))}
          </div>
        ) : errorRecomendadas ? (
          <p className="mt-2 text-[13px] text-[#4A4A68]">
            No pudimos cargar tus recomendaciones. Revisa las vacantes desde el botón «Ver todas».
          </p>
        ) : recomendadas && recomendadas.length > 0 ? (
          <div className="mt-3 space-y-3">
            {recomendadas.map((vacante) => (
              <VacanteCard key={vacante.id} vacante={vacante} />
            ))}
          </div>
        ) : (
          <p className="mt-2 text-[13px] leading-[1.5] text-[#4A4A68]">
            Todavía no hay vacantes con al menos 40 % de coincidencia. Completa tu perfil y sube tu CV para mejorar tus resultados.
          </p>
        )}
      </section>

      {/* Flujo compacto en 3 pasos */}
      <section aria-label="Flujo recomendado" className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {FLOW_STEPS.map(({ step, title, description, href, cta, Icon }) => (
          <Link
            key={step}
            href={href}
            className="group flex flex-col justify-between rounded-2xl border border-[#E4E3F1] bg-white p-5 transition-colors hover:border-[#3730A3]/40 hover:bg-[#FDFDFE]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEEDFC] text-[#3730A3]">
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </span>
                <span className="text-[12px] font-extrabold tracking-wider text-[#6B6A8A]">
                  PASO {step}
                </span>
              </div>

              <h2 className="mt-4 text-[16px] font-bold text-[#12122B]">
                {title}
              </h2>
              <p className="mt-1 text-[13px] leading-[1.5] text-[#4A4A68]">
                {description}
              </p>
            </div>

            <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-bold text-[#3730A3]">
              {cta}
              <ArrowRight
                aria-hidden="true"
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              />
            </span>
          </Link>
        ))}
      </section>

      {/* Acceso directo al directorio de empresas */}
      <section className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E4E3F1] bg-white px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F7F6FC] text-[#3730A3]">
            <Building2 aria-hidden="true" className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[14px] font-bold text-[#12122B]">
              Directorio y reseñas de empresas
            </p>
            <p className="text-[12px] text-[#4A4A68]">
              Consulta empresas verificadas y experiencias reales de otros estudiantes.
            </p>
          </div>
        </div>

        <Link
          href="/empresas"
          className="inline-flex h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#E4E3F1] px-3.5 text-[13px] font-bold text-[#12122B] transition-colors hover:bg-[#EEEDFC] hover:text-[#3730A3]"
        >
          <span>Ver empresas</span>
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}