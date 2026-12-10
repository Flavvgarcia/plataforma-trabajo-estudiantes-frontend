"use client";

import {
  ArrowRight,
  BarChart3,
  FileSearch,
  ShieldAlert,
  Users,
} from "lucide-react";
import Link from "next/link";

const ADMIN_STEPS = [
  {
    step: "01",
    title: "Supervisa métricas generales",
    description: "Revisa el estado de usuarios, empresas, vacantes y actividad general.",
    href: "/admin/dashboard",
    cta: "Ir al dashboard",
    Icon: BarChart3,
  },
  {
    step: "02",
    title: "Administra usuarios y cuentas",
    description: "Consulta registros, roles y el estado de las cuentas de la plataforma.",
    href: "/admin/usuarios",
    cta: "Ver usuarios",
    Icon: Users,
  },
  {
    step: "03",
    title: "Modera contenido y reportes",
    description: "Atiende reportes pendientes y verifica la calidad de las publicaciones.",
    href: "/admin/moderacion",
    cta: "Ir a moderación",
    Icon: ShieldAlert,
  },
];

export function AdminHomeView() {
  return (
    <div className="mx-auto flex w-full max-w-[920px] flex-col gap-5 py-2">
      <section className="rounded-2xl border border-linea bg-white p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-[540px]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-tinte px-3 py-1 text-[12px] font-bold text-marca">
              Panel de Administración · Talented
            </span>
            <h1 className="mt-3 text-[24px] leading-[1.2] font-extrabold tracking-[-0.02em] text-tinta sm:text-[28px]">
              Bienvenido al centro de control
            </h1>
            <p className="mt-1.5 text-[14px] leading-[1.55] text-pizarra">
              Monitorea métricas, gestiona cuentas, modera reportes y consulta la bitácora de auditoría.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/admin/dashboard"
              className="inline-flex h-[42px] items-center justify-center gap-2 rounded-xl bg-marca px-4 text-[13px] font-bold text-white transition-colors hover:bg-marca-oscuro"
            >
              <span>Abrir dashboard</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href="/admin/auditoria"
              className="inline-flex h-[42px] items-center justify-center rounded-xl border border-linea bg-white px-4 text-[13px] font-bold text-tinta transition-colors hover:bg-fondo"
            >
              Auditoría
            </Link>
          </div>
        </div>
      </section>

      <section aria-label="Flujo de administración" className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {ADMIN_STEPS.map(({ step, title, description, href, cta, Icon }) => (
          <Link
            key={step}
            href={href}
            className="group flex flex-col justify-between rounded-2xl border border-linea bg-white p-5 transition-colors hover:border-marca/40 hover:bg-[#FDFDFE]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-tinte text-marca">
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </span>
                <span className="text-[12px] font-extrabold tracking-wider text-[#6B6A8A]">
                  PASO {step}
                </span>
              </div>
              <h2 className="mt-4 text-[16px] font-bold text-tinta">
                {title}
              </h2>
              <p className="mt-1 text-[13px] leading-[1.5] text-pizarra">
                {description}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-bold text-marca">
              {cta}
              <ArrowRight
                aria-hidden="true"
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              />
            </span>
          </Link>
        ))}
      </section>

      <section className="flex flex-col justify-between gap-3 rounded-2xl border border-linea bg-white px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-fondo text-marca">
            <FileSearch aria-hidden="true" className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[14px] font-bold text-tinta">
              Registro de auditoría y vacantes
            </p>
            <p className="text-[12px] text-pizarra">
              Revisa acciones administrativas y detalles de vacantes publicadas.
            </p>
          </div>
        </div>
        <Link
          href="/admin/auditoria"
          className="inline-flex h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-linea px-3.5 text-[13px] font-bold text-tinta transition-colors hover:bg-tinte hover:text-marca"
        >
          <span>Ver auditoría</span>
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}