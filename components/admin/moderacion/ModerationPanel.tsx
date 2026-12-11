"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  decidir,
  listarReportes,
  type AccionModeracion,
  type EstadoReporte,
  type ReporteResena,
} from "./moderacionService";

type Vista = "pendientes" | "mantenida" | "eliminada";

const VISTAS: { value: Vista; label: string }[] = [
  { value: "pendientes", label: "Pendientes" },
  { value: "mantenida", label: "Mantenidas" },
  { value: "eliminada", label: "Eliminadas" },
];

const ESTADO: Record<EstadoReporte, { label: string; clase: string }> = {
  abierto: { label: "Pendiente", clase: "bg-[#fff3dc] text-[#714000]" },
  aclaracion_solicitada: { label: "En aclaración", clase: "bg-tinte text-marca" },
  mantenida: { label: "Reseña mantenida", clase: "bg-[#EEF8F0] text-[#15803D]" },
  eliminada: { label: "Reseña eliminada", clase: "bg-[#FEF2F2] text-[#B42318]" },
};

const ACCIONES: Record<AccionModeracion, { label: string; ayuda: string }> = {
  mantener: { label: "Mantener reseña", ayuda: "Justifica por qué la reseña cumple las reglas. Se resuelven todos sus reportes." },
  pedir_aclaracion: { label: "Pedir aclaración al autor", ayuda: "Escribe la pregunta que verá el autor de la reseña." },
  eliminar: { label: "Eliminar reseña", ayuda: "Justifica la eliminación. La reseña deja de mostrarse y se resuelven sus reportes." },
};

const outline =
  "cursor-pointer rounded-xl border-2 border-marca bg-white px-3 py-2 font-bold text-marca hover:bg-tinte disabled:cursor-default disabled:opacity-50";
const primary =
  "cursor-pointer rounded-xl border-2 border-marca bg-marca px-3 py-2 font-bold text-white hover:bg-[#29237e] disabled:opacity-50";

const fechaCorta = new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
const MENSAJE_MIN = 5;

function fecha(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : fechaCorta.format(d);
}

function Estrellas({ valor, etiqueta }: { valor: number; etiqueta: string }) {
  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <dt className="text-[#525270]">{etiqueta}</dt>
      <dd className="font-bold" aria-label={`${valor} de 5`}>
        {"★".repeat(valor)}
        <span className="text-[#D4D3E6]">{"★".repeat(Math.max(0, 5 - valor))}</span>
      </dd>
    </div>
  );
}

export default function ModerationPanel() {
  const [vista, setVista] = useState<Vista>("pendientes");
  const [reportes, setReportes] = useState<ReporteResena[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [accion, setAccion] = useState<AccionModeracion | null>(null);
  const [mensaje, setMensaje] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    const control = new AbortController();
    listarReportes(vista === "pendientes" ? null : vista, pagina, control.signal)
      .then((data) => {
        setReportes(data.reportes);
        setTotal(data.total);
        setError(null);
        setSelectedId((actual) =>
          actual && data.reportes.some((r) => r.id === actual) ? actual : data.reportes[0]?.id ?? null
        );
      })
      .catch((e: unknown) => {
        if (!control.signal.aborted) setError(e instanceof Error ? e.message : "No se pudieron cargar los reportes.");
      })
      .finally(() => {
        if (!control.signal.aborted) setCargando(false);
      });
    return () => control.abort();
  }, [vista, pagina, recarga]);

  const seleccionado = reportes.find((r) => r.id === selectedId) ?? null;
  const ultimaPagina = Math.max(1, Math.ceil(total / 10));
  const enAclaracion = reportes.filter((r) => r.estado === "aclaracion_solicitada").length;
  const pendiente = seleccionado && (seleccionado.estado === "abierto" || seleccionado.estado === "aclaracion_solicitada");
  const esperandoRespuesta =
    seleccionado?.estado === "aclaracion_solicitada" && !seleccionado.aclaracionRespuesta;

  async function confirmar() {
    if (!seleccionado || !accion) return;
    if (mensaje.trim().length < MENSAJE_MIN) {
      setErrorAccion(`Escribe al menos ${MENSAJE_MIN} caracteres; queda en la bitácora.`);
      return;
    }
    setGuardando(true);
    try {
      const actualizado = await decidir(seleccionado.id, accion, mensaje);
      setAviso(`${ACCIONES[accion].label}: reseña de ${actualizado.empresa}.`);
      setAccion(null);
      setMensaje("");
      setErrorAccion("");
      setRecarga((n) => n + 1);
    } catch (e) {
      setErrorAccion(e instanceof Error ? e.message : "No se pudo guardar la decisión.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div lang="es" className="leading-snug text-tinta">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[24px] leading-tight font-bold tracking-tight sm:text-[28px]">Moderación</h1>
            <p className="mt-1 text-sm text-[#525270]">Reseñas de empresas reportadas por la comunidad.</p>
          </div>
          <Link href="/admin/auditoria" className={outline + " text-sm"}>
            Ver auditoría
          </Link>
        </header>

        <dl className="mb-4 grid grid-cols-2 gap-2 sm:max-w-md sm:gap-3">
          <div className="rounded-2xl border border-linea bg-white p-3 sm:p-4">
            <dt className="text-xs text-[#525270] sm:text-sm">
              {vista === "pendientes" ? "Pendientes" : VISTAS.find((v) => v.value === vista)?.label}
            </dt>
            <dd className="mt-1 text-2xl font-bold text-[#bf5300] sm:text-3xl">{cargando && reportes.length === 0 ? <span aria-label="Cargando" className="esqueleto inline-block h-7 w-10 rounded-lg align-middle" /> : total}</dd>
          </div>
          {vista === "pendientes" && (
            <div className="rounded-2xl border border-linea bg-white p-3 sm:p-4">
              <dt className="text-xs text-[#525270] sm:text-sm">En aclaración (esta página)</dt>
              <dd className="mt-1 text-2xl font-bold text-marca sm:text-3xl">{cargando && reportes.length === 0 ? <span aria-label="Cargando" className="esqueleto inline-block h-7 w-10 rounded-lg align-middle" /> : enAclaracion}</dd>
            </div>
          )}
        </dl>

        <div role="group" aria-label="Filtrar reportes" className="mb-4 flex flex-wrap gap-2">
          {VISTAS.map((v) => (
            <button
              key={v.value}
              type="button"
              aria-pressed={vista === v.value}
              onClick={() => {
                setVista(v.value);
                setPagina(1);
                setAviso("");
                setAccion(null);
              }}
              className={outline + " text-sm aria-pressed:bg-marca aria-pressed:text-white"}
            >
              {v.label}
            </button>
          ))}
        </div>

        <p role="status" className="mb-3 rounded-lg bg-tinte px-3 py-2 text-sm text-marca empty:hidden">
          {aviso}
        </p>

        <div className="grid items-start gap-3 min-[850px]:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <section aria-label="Bandeja de reportes">
            {error ? (
              <div role="alert" className="rounded-xl border border-[#B42318] bg-[#FEF3F2] p-4 text-sm text-[#7A271A]">
                <p className="font-semibold">{error}</p>
                <button type="button" onClick={() => setRecarga((n) => n + 1)} className="mt-2 font-semibold text-marca underline">
                  Reintentar
                </button>
              </div>
            ) : null}
            <ul className="grid gap-2.5">
              {reportes.map((r) => (
                <li
                  key={r.id}
                  className={`rounded-2xl border bg-white p-4 ${
                    seleccionado?.id === r.id ? "border-marca ring-1 ring-inset ring-marca" : "border-linea"
                  }`}
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-1">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ESTADO[r.estado].clase}`}>
                      {ESTADO[r.estado].label}
                    </span>
                    <small className="text-[#525270]">{fecha(r.creadoEn)}</small>
                  </div>
                  <h2 className="font-bold">{r.empresa}</h2>
                  <p className="my-2 line-clamp-2 text-sm text-[#525270]">Motivo: {r.motivo}</p>
                  {r.reportesDeLaResena > 1 && (
                    <p className="mb-2 text-xs font-semibold text-[#B42318]">{r.reportesDeLaResena} reportes sobre esta reseña</p>
                  )}
                  <button
                    type="button"
                    aria-label={`Revisar reporte de ${r.empresa}`}
                    onClick={() => {
                      setSelectedId(r.id);
                      setAccion(null);
                      setMensaje("");
                      setErrorAccion("");
                    }}
                    className={outline + " w-full py-1.5 text-sm"}
                  >
                    Revisar
                  </button>
                </li>
              ))}
            </ul>
            {!cargando && !error && reportes.length === 0 && (
              <p className="rounded-xl border border-linea bg-white p-5">
                {vista === "pendientes" ? "No hay reportes pendientes. 🎉" : "No hay reportes en esta vista."}
              </p>
            )}
            {cargando && reportes.length === 0 && (
              <div aria-busy="true" className="grid gap-2.5">
                <span className="sr-only" role="status">Cargando reportes…</span>
                {[0, 1, 2].map((i) => (
                  <div key={i} aria-hidden="true" className="rounded-2xl border border-linea bg-white p-4">
                    <div className="flex justify-between">
                      <div className="esqueleto h-5 w-20 rounded-full" />
                      <div className="esqueleto h-3 w-16 rounded-full" />
                    </div>
                    <div className="esqueleto mt-3 h-4 w-1/2 rounded-full" />
                    <div className="esqueleto mt-2.5 h-3 w-4/5 rounded-full" />
                    <div className="esqueleto mt-4 h-8 w-full rounded-xl" />
                  </div>
                ))}
              </div>
            )}
            {total > 10 && (
              <div className="mt-3 flex items-center justify-between gap-2 text-sm text-[#525270]">
                <span>
                  Página {pagina} de {ultimaPagina}
                </span>
                <div className="flex gap-2">
                  <button type="button" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)} className={outline + " px-3 py-1"}>
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={pagina >= ultimaPagina}
                    onClick={() => setPagina((p) => p + 1)}
                    className={outline + " px-3 py-1"}
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </section>

          {seleccionado && (
            <aside aria-label="Detalle del reporte" className="rounded-2xl border-2 border-marca bg-white p-4 min-[850px]:sticky min-[850px]:top-4">
              <div className="grid gap-3">
                <h2 className="text-lg leading-tight font-bold">Reseña de {seleccionado.empresa}</h2>
                <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${ESTADO[seleccionado.estado].clase}`}>
                  {ESTADO[seleccionado.estado].label}
                </span>
                <dl className="grid gap-1.5 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#525270]">Autor</dt>
                    <dd className="text-right font-bold">{seleccionado.autor ?? "Cuenta eliminada"}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#525270]">Reportada por</dt>
                    <dd className="text-right font-bold">{seleccionado.reportadoPor ?? "—"}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#525270]">Motivo del reporte</dt>
                    <dd className="text-right font-bold">{seleccionado.motivo}</dd>
                  </div>
                </dl>
                <div className="rounded-xl bg-fondo p-3">
                  <p className="mb-1 text-xs font-medium text-[#525270]">Texto de la reseña</p>
                  <p className="text-sm break-words whitespace-pre-line">“{seleccionado.comentario}”</p>
                  <dl className="mt-3 grid gap-1">
                    <Estrellas etiqueta="Clima laboral" valor={seleccionado.calificaciones.clima} />
                    <Estrellas etiqueta="Estabilidad" valor={seleccionado.calificaciones.estabilidad} />
                    <Estrellas etiqueta="Crecimiento" valor={seleccionado.calificaciones.crecimiento} />
                    <Estrellas etiqueta="Trato en el proceso" valor={seleccionado.calificaciones.trato} />
                  </dl>
                </div>
                {seleccionado.aclaracionPregunta && (
                  <div className="rounded-lg bg-amber-50 p-2.5 text-sm break-words">
                    <p>
                      <strong>Pregunta al autor:</strong> {seleccionado.aclaracionPregunta}
                    </p>
                    <p className="mt-1">
                      <strong>Respuesta:</strong> {seleccionado.aclaracionRespuesta ?? "El autor aún no responde."}
                    </p>
                  </div>
                )}
                {seleccionado.resolucion && (
                  <p className="rounded-lg bg-fondo p-2.5 text-sm">
                    <strong>Resolución ({fecha(seleccionado.resueltoEn)}):</strong> {seleccionado.resolucion}
                  </p>
                )}

                {pendiente && !accion && (
                  <div className="grid gap-2">
                    <button type="button" className={primary} onClick={() => setAccion("mantener")}>
                      {ACCIONES.mantener.label}
                    </button>
                    <button
                      type="button"
                      className={outline}
                      disabled={esperandoRespuesta}
                      title={esperandoRespuesta ? "Espera la respuesta del autor" : undefined}
                      onClick={() => setAccion("pedir_aclaracion")}
                    >
                      {ACCIONES.pedir_aclaracion.label}
                    </button>
                    <button
                      type="button"
                      className="cursor-pointer rounded-xl border-2 border-red-600 px-3 py-2 font-bold text-red-700 hover:bg-red-50"
                      onClick={() => setAccion("eliminar")}
                    >
                      {ACCIONES.eliminar.label}
                    </button>
                  </div>
                )}

                {pendiente && accion && (
                  <form
                    className="grid gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void confirmar();
                    }}
                  >
                    <label htmlFor="mensaje-moderacion" className="text-sm font-semibold">
                      {ACCIONES[accion].label}
                    </label>
                    <p className="text-xs text-[#525270]">{ACCIONES[accion].ayuda}</p>
                    <textarea
                      id="mensaje-moderacion"
                      rows={3}
                      maxLength={1000}
                      value={mensaje}
                      onChange={(e) => {
                        setMensaje(e.target.value);
                        setErrorAccion("");
                      }}
                      className="rounded-xl border border-[#aaa8bf] p-3 text-sm"
                    />
                    {errorAccion && (
                      <p role="alert" className="text-xs font-semibold text-[#B42318]">
                        {errorAccion}
                      </p>
                    )}
                    <div className="flex flex-wrap justify-end gap-2">
                      <button type="button" className={outline} onClick={() => setAccion(null)}>
                        Cancelar
                      </button>
                      <button type="submit" disabled={guardando} className={primary}>
                        {guardando ? "Guardando…" : "Confirmar"}
                      </button>
                    </div>
                  </form>
                )}
                <p className="text-xs text-[#525270]">Toda decisión queda en el registro de auditoría.</p>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
