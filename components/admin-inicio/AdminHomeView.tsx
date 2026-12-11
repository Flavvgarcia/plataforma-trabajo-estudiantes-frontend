"use client";

import { ArrowRight, Building2, FileSearch, PauseCircle, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { conteoPorEstado } from "@/components/admin/detalle-vacante/adminVacantesService";
import { listarEmpresasAdmin } from "@/components/admin/empresas/empresasAdminService";
import { listarReportes } from "@/components/admin/moderacion/moderacionService";
import { PasosAvance } from "@/components/ui/PasosAvance";
import { useSesion } from "@/lib/api/useSesion";

type Estado = { cargando: true } | { cargando: false; n: number | null };
const listo = (n: number | null): Estado => ({ cargando: false, n });

function contar(e: Estado, uno: string, varios: string, cero: string) {
  if (e.cargando) return undefined;
  if (e.n === null) return "No se pudo consultar";
  return e.n === 0 ? cero : `${e.n} ${e.n === 1 ? uno : varios}`;
}

export function AdminHomeView() {
  const sesion = useSesion();
  const nombre = sesion?.cuenta.nombre?.trim().split(/\s+/)[0] ?? "";
  const [reportes, setReportes] = useState<Estado>({ cargando: true });
  const [empresas, setEmpresas] = useState<Estado>({ cargando: true });
  const [pausadas, setPausadas] = useState<Estado>({ cargando: true });

  useEffect(() => {
    let vigente = true;
    listarReportes(null, 1)
      .then((r) => vigente && setReportes(listo(r.total)))
      .catch(() => vigente && setReportes(listo(null)));
    // Primera página (hasta 20 empresas): suficiente para avisar si hay alguna por verificar.
    listarEmpresasAdmin({ estado: "activa" }, 1)
      .then((r) => vigente && setEmpresas(listo(r.empresas.filter((e) => !e.verificada).length)))
      .catch(() => vigente && setEmpresas(listo(null)));
    conteoPorEstado()
      .then((c) => vigente && setPausadas(listo(c.pausada ?? 0)))
      .catch(() => vigente && setPausadas(listo(null)));
    return () => {
      vigente = false;
    };
  }, []);

  const pendiente = (e: Estado) => !e.cargando && e.n === 0;
  const pasos = [
    {
      titulo: "Atiende reportes",
      texto: "Reseñas reportadas por la comunidad: mantenlas, pide aclaración o elimínalas.",
      href: "/admin/moderacion",
      accion: "Ir a moderación",
      Icono: ShieldAlert,
      listo: pendiente(reportes),
      cargando: reportes.cargando,
      detalle: contar(reportes, "reporte pendiente", "reportes pendientes", "Sin reportes pendientes"),
    },
    {
      titulo: "Verifica empresas",
      texto: "Revisa que las empresas nuevas sean reales antes de marcarlas como verificadas.",
      href: "/admin/empresas",
      accion: "Ver empresas",
      Icono: Building2,
      listo: pendiente(empresas),
      cargando: empresas.cargando,
      detalle: contar(empresas, "empresa sin verificar", "empresas sin verificar", "Todas verificadas"),
    },
    {
      titulo: "Revisa vacantes pausadas",
      texto: "Decide si cada vacante pausada debe reactivarse o retirarse.",
      href: "/admin/detalle-vacante",
      accion: "Revisar vacantes",
      Icono: PauseCircle,
      listo: pendiente(pausadas),
      cargando: pausadas.cargando,
      detalle: contar(pausadas, "vacante pausada", "vacantes pausadas", "Ninguna pausada"),
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-[920px] flex-col gap-5 py-2">
      <section className="rounded-2xl border border-linea bg-white p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-[540px]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-tinte px-3 py-1 text-[12px] font-bold text-marca">
              Panel de Administración · Talented
            </span>
            <h1 className="mt-3 text-[24px] leading-[1.2] font-extrabold tracking-[-0.02em] text-tinta sm:text-[28px]">
              {sesion ? (nombre ? `Hola, ${nombre}` : "Centro de control") : <span aria-hidden="true" className="esqueleto inline-block h-8 w-56 rounded-lg align-middle" />}
            </h1>
            <p className="mt-1.5 text-[14px] leading-[1.55] text-pizarra">
              Esto es lo que necesita tu atención hoy.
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

      <PasosAvance
        titulo="Pendientes"
        pasos={pasos}
        etiquetaContador="al día"
        etiquetaPendiente={() => "PENDIENTE"}
        etiquetaListo="AL DÍA"
        completo={{ titulo: "Todo al día.", texto: "No hay reportes, empresas por verificar ni vacantes pausadas." }}
      />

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