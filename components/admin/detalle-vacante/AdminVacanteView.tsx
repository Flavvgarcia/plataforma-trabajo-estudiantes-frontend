"use client";

import {
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  PauseCircle,
  Search,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  cambiarEstadoAdminVacante,
  candidatosDeVacante,
  conteoPorEstado,
  eliminarAdminVacante,
  historialDeVacante,
  listarAdminVacantes,
  obtenerAdminVacanteDetalle,
  type AdminVacanteDetalle,
  type AdminVacanteResumen,
  type CandidatoAdmin,
  type EstadoAdminVacante,
  type EventoHistorial,
} from "./adminVacantesService";
import { ImportarVacantes } from "./ImportarVacantes";

type Filter = "todas" | EstadoAdminVacante;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "vigente", label: "Activas" },
  { value: "pausada", label: "Pausadas" },
  { value: "vencida", label: "Vencidas" },
  { value: "retirada", label: "Retiradas" },
];

const ESTADO_META: Record<EstadoAdminVacante, { label: string; clase: string }> = {
  vigente: { label: "Activa", clase: "border-[#BBF7D0] bg-[#EEF8F0] text-[#15803D]" },
  pausada: { label: "Pausada", clase: "border-[#FDE68A] bg-[#FFF8EA] text-[#B45309]" },
  vencida: { label: "Vencida", clase: "border-linea bg-[#F3F2F8] text-pizarra" },
  retirada: { label: "Retirada", clase: "border-[#FECACA] bg-[#FEF2F2] text-[#B42318]" },
};

const MODALIDAD: Record<AdminVacanteResumen["modalidad"], string> = {
  remoto: "Remoto",
  hibrido: "Híbrido",
  presencial: "Presencial",
};

const TIPO: Record<AdminVacanteResumen["tipo"], string> = {
  residencia: "Residencia",
  practicas: "Prácticas",
  primer_empleo: "Primer empleo",
};

const MOTIVO_MIN = 5;

function fecha(iso: string | null, conHora = false): string {
  if (!iso) return "Sin fecha";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(conHora ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

function ubicacion(v: AdminVacanteResumen): string {
  if (v.modalidad === "remoto") return "Remoto";
  return [v.ciudad, v.estadoMx].filter(Boolean).join(", ") || "Sin ubicación";
}

function mensaje(e: unknown, porDefecto: string): string {
  return e instanceof Error ? e.message : porDefecto;
}

export function AdminVacanteView() {
  const [vacantes, setVacantes] = useState<AdminVacanteResumen[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [errorLista, setErrorLista] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [qDiferida, setQDiferida] = useState("");
  const [filter, setFilter] = useState<Filter>("todas");
  // null mientras carga: las tarjetas muestran esqueleto en lugar de ceros.
  const [conteos, setConteos] = useState<Record<string, number> | null>(null);
  const [recarga, setRecarga] = useState(0);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detalle, setDetalle] = useState<AdminVacanteDetalle | null>(null);
  const [candidatos, setCandidatos] = useState<CandidatoAdmin[] | null>(null);
  const [historial, setHistorial] = useState<EventoHistorial[]>([]);
  const [pestana, setPestana] = useState<"detalle" | "candidatos">("detalle");

  const [note, setNote] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const [confirmarBorrar, setConfirmarBorrar] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setQDiferida(query), 400);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    const control = new AbortController();
    listarAdminVacantes(
      { estado: filter === "todas" ? undefined : filter, q: qDiferida },
      1,
      control.signal
    )
      .then((data) => {
        setVacantes(data.vacantes);
        setTotal(data.total);
        setPagina(1);
        setErrorLista(null);
        setSelectedId((actual) =>
          actual && data.vacantes.some((v) => v.id === actual) ? actual : data.vacantes[0]?.id ?? null
        );
      })
      .catch((e: unknown) => {
        if (!control.signal.aborted) setErrorLista(mensaje(e, "No se pudieron cargar las vacantes."));
      })
      .finally(() => {
        if (!control.signal.aborted) setCargando(false);
      });
    return () => control.abort();
  }, [filter, qDiferida, recarga]);

  useEffect(() => {
    conteoPorEstado()
      .then(setConteos)
      .catch(() => setConteos({}));
  }, [recarga]);

  const cargarDetalle = useCallback(async (id: string) => {
    try {
      const [d, h] = await Promise.all([
        obtenerAdminVacanteDetalle(id),
        historialDeVacante(id).catch(() => []),
      ]);
      setDetalle(d);
      setHistorial(h);
    } catch (e) {
      setError(mensaje(e, "No se pudo cargar la vacante."));
    }
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    let vigente = true;
    Promise.all([obtenerAdminVacanteDetalle(selectedId), historialDeVacante(selectedId).catch(() => [])])
      .then(([d, h]) => {
        if (!vigente) return;
        setDetalle(d);
        setHistorial(h);
      })
      .catch((e: unknown) => {
        if (vigente) setError(mensaje(e, "No se pudo cargar la vacante."));
      });
    return () => {
      vigente = false;
    };
  }, [selectedId]);

  useEffect(() => {
    if (pestana !== "candidatos" || !selectedId) return;
    let vigente = true;
    candidatosDeVacante(selectedId)
      .then((c) => {
        if (vigente) setCandidatos(c);
      })
      .catch((e: unknown) => {
        if (vigente) setError(mensaje(e, "No se pudieron cargar los candidatos."));
      });
    return () => {
      vigente = false;
    };
  }, [pestana, selectedId]);

  async function cargarMas() {
    try {
      const data = await listarAdminVacantes(
        { estado: filter === "todas" ? undefined : filter, q: qDiferida },
        pagina + 1
      );
      setVacantes((prev) => [...prev, ...data.vacantes]);
      setTotal(data.total);
      setPagina((p) => p + 1);
    } catch (e) {
      setErrorLista(mensaje(e, "No se pudieron cargar más vacantes."));
    }
  }

  function motivoValido(): string | null {
    const limpio = note.trim();
    if (limpio.length < MOTIVO_MIN) {
      setError(`Escribe un motivo de al menos ${MOTIVO_MIN} caracteres; queda en la bitácora.`);
      return null;
    }
    return limpio;
  }

  async function cambiarEstado(estado: EstadoAdminVacante, aviso: string) {
    if (!detalle) return;
    const motivo = motivoValido();
    if (!motivo) return;
    setTrabajando(true);
    try {
      await cambiarEstadoAdminVacante(detalle.id, estado, motivo);
      setNote("");
      setError("");
      setNotice(aviso);
      setVacantes((prev) => prev.map((v) => (v.id === detalle.id ? { ...v, estado } : v)));
      await cargarDetalle(detalle.id);
      setRecarga((n) => n + 1);
    } catch (e) {
      setError(mensaje(e, "No se pudo cambiar el estado."));
    } finally {
      setTrabajando(false);
    }
  }

  async function borrar() {
    if (!detalle) return;
    const motivo = motivoValido();
    if (!motivo) {
      setConfirmarBorrar(false);
      return;
    }
    setTrabajando(true);
    try {
      await eliminarAdminVacante(detalle.id, motivo);
      setNotice(`Vacante «${detalle.titulo}» eliminada.`);
      setNote("");
      setError("");
      setDetalle(null);
      setSelectedId(null);
      setRecarga((n) => n + 1);
    } catch (e) {
      setError(mensaje(e, "No se pudo eliminar la vacante."));
    } finally {
      setTrabajando(false);
      setConfirmarBorrar(false);
    }
  }

  const stats = [
    { label: "Activas", value: conteos ? conteos.vigente ?? 0 : null, color: "text-[#15803D]" },
    { label: "Pausadas", value: conteos ? conteos.pausada ?? 0 : null, color: "text-[#B45309]" },
    { label: "Vencidas", value: conteos ? conteos.vencida ?? 0 : null, color: "text-pizarra" },
    { label: "Retiradas", value: conteos ? conteos.retirada ?? 0 : null, color: "text-[#B42318]" },
  ];

  return (
    <div lang="es" className="mx-auto w-full max-w-6xl text-tinta">
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[24px] leading-tight font-bold tracking-tight sm:text-[28px]">Revisión de vacantes</h1>
          <p className="mt-1 text-sm text-pizarra">
            Todas las vacantes de empresas y fuentes externas: cambia su estado, revisa candidatos o elimínalas.
          </p>
        </div>
        <ImportarVacantes onImportadas={() => setRecarga((n) => n + 1)} />
      </header>

      <dl className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-linea bg-white p-3.5">
            <dt className="text-xs font-medium text-pizarra sm:text-sm">{s.label}</dt>
            <dd className={`mt-1 text-2xl font-bold ${s.color}`}>
              {s.value === null ? <span aria-label="Cargando" className="esqueleto inline-block h-7 w-10 rounded-lg align-middle" /> : s.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filtrar vacantes por estado" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => {
                setFilter(f.value);
                setError("");
              }}
              className="cursor-pointer rounded-xl border border-linea bg-white px-3 py-1.5 text-sm font-medium text-pizarra transition hover:bg-tinte aria-pressed:border-marca aria-pressed:bg-marca aria-pressed:text-white"
            >
              {f.label}
            </button>
          ))}
        </div>

        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Buscar vacante</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pizarra"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por título..."
            className="w-full rounded-xl border border-linea bg-white py-2 pr-3 pl-9 text-sm text-tinta placeholder:text-[#6B6A8A] focus:border-marca focus:outline-none"
          />
        </label>
      </div>

      <p
        role="status"
        className="mb-4 rounded-xl bg-tinte px-3.5 py-2 text-sm font-medium text-marca empty:hidden"
      >
        {notice}
      </p>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <section aria-label="Listado de vacantes" className="grid gap-2.5">
          {errorLista ? (
            <div role="alert" className="rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-4 text-sm text-[#7A271A]">
              <p className="font-semibold">{errorLista}</p>
              <button
                type="button"
                onClick={() => setRecarga((n) => n + 1)}
                className="mt-2 rounded-xl bg-marca px-3 py-1.5 text-xs font-semibold text-white"
              >
                Reintentar
              </button>
            </div>
          ) : null}

          {vacantes.map((v) => {
            const meta = ESTADO_META[v.estado];
            const isSelected = selectedId === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setSelectedId(v.id);
                  setCandidatos(null);
                  setPestana("detalle");
                  setError("");
                  setConfirmarBorrar(false);
                }}
                aria-current={isSelected ? "true" : undefined}
                className={`w-full cursor-pointer rounded-2xl border bg-white p-4 text-left transition ${
                  isSelected
                    ? "border-marca ring-1 ring-inset ring-marca"
                    : "border-linea hover:border-marca/50"
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-pizarra">{v.fuente}</span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.clase}`}>
                    {meta.label}
                  </span>
                </div>
                <p className="font-bold text-tinta">{v.titulo}</p>
                <p className="mt-0.5 text-sm text-pizarra">{v.empresa}</p>
                <p className="mt-2 text-xs text-[#6B6A8A]">
                  {MODALIDAD[v.modalidad]} · {v.coincidencias} coincidencias calculadas
                </p>
              </button>
            );
          })}

          {!cargando && !errorLista && vacantes.length === 0 && (
            <p className="rounded-2xl border border-linea bg-white p-5 text-sm text-pizarra">
              No hay vacantes que coincidan con el filtro actual.
            </p>
          )}
          {cargando && (
            <div aria-busy="true" className="flex flex-col gap-3">
              <span className="sr-only" role="status">Cargando vacantes…</span>
              {[0, 1, 2].map((i) => (
                <div key={i} aria-hidden="true" className="rounded-2xl border border-linea bg-white p-4">
                  <div className="flex justify-between">
                    <div className="esqueleto h-3 w-16 rounded-full" />
                    <div className="esqueleto h-5 w-14 rounded-full" />
                  </div>
                  <div className="esqueleto mt-3 h-4 w-3/4 rounded-full" />
                  <div className="esqueleto mt-2 h-3 w-1/3 rounded-full" />
                  <div className="esqueleto mt-3 h-3 w-1/2 rounded-full" />
                </div>
              ))}
            </div>
          )}
          {vacantes.length < total && (
            <button
              type="button"
              onClick={cargarMas}
              className="rounded-xl border border-marca bg-white px-4 py-2 text-sm font-semibold text-marca hover:bg-tinte"
            >
              Cargar más ({vacantes.length} de {total})
            </button>
          )}
        </section>

        {!detalle && selectedId && !error && (
          <div aria-busy="true" className="rounded-2xl border border-linea bg-white p-5">
            <span className="sr-only" role="status">Cargando la vacante…</span>
            <div aria-hidden="true">
              <div className="esqueleto h-5 w-16 rounded-full" />
              <div className="esqueleto mt-3 h-6 w-2/3 rounded-lg" />
              <div className="esqueleto mt-2 h-3.5 w-28 rounded-full" />
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="esqueleto h-16 rounded-xl" />
                ))}
              </div>
              <div className="esqueleto mt-5 h-3.5 w-full rounded-full" />
              <div className="esqueleto mt-2 h-3.5 w-4/5 rounded-full" />
            </div>
          </div>
        )}
        {detalle && (
          <article
            aria-label={`Detalle de ${detalle.titulo}`}
            className="rounded-2xl border border-linea bg-white p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-linea pb-4">
              <div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ESTADO_META[detalle.estado].clase}`}
                >
                  {ESTADO_META[detalle.estado].label}
                </span>
                <h2 className="mt-1.5 text-xl font-bold text-tinta">{detalle.titulo}</h2>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-pizarra">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  {detalle.empresa}
                  {detalle.empresaVerificada && (
                    <BadgeCheck className="h-4 w-4 text-marca" aria-label="Empresa verificada" />
                  )}
                </p>
                {detalle.publicadaPor && (
                  <p className="mt-0.5 text-xs text-[#6B6A8A]">Publicada por {detalle.publicadaPor}</p>
                )}
              </div>
              {detalle.enlaceAplicar && (
                <a
                  href={detalle.enlaceAplicar}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-marca hover:underline"
                >
                  Ver publicación original
                </a>
              )}
            </div>

            <div role="tablist" aria-label="Secciones" className="mt-4 flex gap-2">
              {(["detalle", "candidatos"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={pestana === t}
                  onClick={() => setPestana(t)}
                  className="rounded-xl border border-linea px-3 py-1.5 text-sm font-semibold text-pizarra aria-selected:border-marca aria-selected:bg-tinte aria-selected:text-marca"
                >
                  {t === "detalle" ? "Detalle" : "Candidatos"}
                </button>
              ))}
            </div>

            {pestana === "detalle" ? (
              <>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <div className="rounded-xl bg-fondo p-3">
                    <dt className="flex items-center gap-1 text-xs text-pizarra">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      Ubicación
                    </dt>
                    <dd className="mt-1 font-semibold">{ubicacion(detalle)}</dd>
                  </div>
                  <div className="rounded-xl bg-fondo p-3">
                    <dt className="flex items-center gap-1 text-xs text-pizarra">
                      <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                      Modalidad
                    </dt>
                    <dd className="mt-1 font-semibold">
                      {MODALIDAD[detalle.modalidad]} · {TIPO[detalle.tipo]}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-fondo p-3">
                    <dt className="flex items-center gap-1 text-xs text-pizarra">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      Vence
                    </dt>
                    <dd className="mt-1 font-semibold">{fecha(detalle.venceEn)}</dd>
                  </div>
                  <div className="rounded-xl bg-fondo p-3">
                    <dt className="flex items-center gap-1 text-xs text-pizarra">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      Coincidencias
                    </dt>
                    <dd className="mt-1 font-semibold">{detalle.coincidencias}</dd>
                  </div>
                </dl>

                <section className="mt-5">
                  <h3 className="text-sm font-bold text-tinta">Descripción</h3>
                  <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-pizarra">
                    {detalle.descripcion || "Sin descripción."}
                  </p>
                </section>

                <section className="mt-4">
                  <h3 className="text-sm font-bold text-tinta">Habilidades solicitadas</h3>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {detalle.habilidades.length === 0 && (
                      <li className="text-xs text-[#6B6A8A]">Sin habilidades registradas.</li>
                    )}
                    {detalle.habilidades.map((h) => (
                      <li
                        key={h.id}
                        className="rounded-full bg-tinte px-3 py-1 text-xs font-semibold text-marca-oscuro"
                      >
                        {h.nombre}
                        {h.obligatoria ? "" : " (deseable)"}
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            ) : (
              <section className="mt-4" aria-label="Candidatos por coincidencia">
                {candidatos === null ? (
                  <p className="text-sm text-pizarra">Calculando coincidencias…</p>
                ) : candidatos.length === 0 ? (
                  <p className="text-sm text-pizarra">Ningún estudiante activo coincide todavía con esta vacante.</p>
                ) : (
                  <ul className="divide-y divide-[#ECEBF6]">
                    {candidatos.map((c) => (
                      <li key={c.usuarioId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-tinta">{c.nombre}</p>
                          <p className="truncate text-xs text-[#6B6A8A]">
                            {[c.carrera, c.institucion].filter(Boolean).join(" · ") || c.correo}
                          </p>
                        </div>
                        <div className="shrink-0 text-right text-xs text-pizarra">
                          <p className="text-base font-bold text-marca">{c.porcentaje} %</p>
                          <p>
                            {c.brechas} brechas · {c.insignias} insignias
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            <section className="mt-5 border-t border-linea pt-4">
              <label htmlFor="admin-vacante-nota" className="block text-sm font-bold text-tinta">
                Motivo
              </label>
              <textarea
                id="admin-vacante-nota"
                rows={2}
                maxLength={500}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Obligatorio para cualquier cambio; queda en la bitácora de auditoría."
                className="mt-1.5 w-full rounded-xl border border-linea bg-fondo p-2.5 text-sm text-tinta placeholder:text-[#6B6A8A] focus:border-marca focus:bg-white focus:outline-none"
              />
              {error && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-[#B42318]">
                  {error}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                {detalle.estado !== "vigente" && (
                  <button
                    type="button"
                    disabled={trabajando}
                    onClick={() => cambiarEstado("vigente", "Vacante reactivada.")}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-marca px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-marca-oscuro disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Reactivar
                  </button>
                )}
                {detalle.estado === "vigente" && (
                  <button
                    type="button"
                    disabled={trabajando}
                    onClick={() => cambiarEstado("pausada", "Vacante pausada.")}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-linea bg-white px-3.5 py-2 text-sm font-semibold text-tinta transition hover:bg-tinte disabled:opacity-60"
                  >
                    <PauseCircle className="h-4 w-4" aria-hidden="true" />
                    Pausar
                  </button>
                )}
                {detalle.estado !== "retirada" && (
                  <button
                    type="button"
                    disabled={trabajando}
                    onClick={() => cambiarEstado("retirada", "Vacante retirada.")}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-sm font-semibold text-[#B42318] transition hover:bg-[#FEE2E2] disabled:opacity-60"
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Retirar
                  </button>
                )}
                <button
                  type="button"
                  disabled={trabajando}
                  onClick={() => setConfirmarBorrar(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#B42318] bg-white px-3.5 py-2 text-sm font-semibold text-[#B42318] transition hover:bg-[#FEF2F2] disabled:opacity-60"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Eliminar
                </button>
              </div>

              {confirmarBorrar && (
                <div role="alertdialog" aria-labelledby="borrar-titulo" className="mt-3 rounded-xl border border-[#B42318] bg-[#FEF2F2] p-3 text-sm">
                  <p id="borrar-titulo" className="font-semibold text-[#7A271A]">
                    ¿Eliminar definitivamente? Se borran la vacante y sus coincidencias; no se puede deshacer. Para solo
                    ocultarla usa «Retirar».
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      disabled={trabajando}
                      onClick={borrar}
                      className="rounded-xl bg-[#B42318] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                    >
                      Sí, eliminar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmarBorrar(false)}
                      className="rounded-xl border border-linea bg-white px-3 py-1.5 text-xs font-semibold"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </section>

            <section className="mt-5 border-t border-linea pt-4">
              <h3 className="text-sm font-bold text-tinta">Historial (auditoría)</h3>
              {historial.length === 0 ? (
                <p className="mt-2 text-xs text-[#6B6A8A]">Sin movimientos registrados.</p>
              ) : (
                <ol className="mt-2 grid gap-2 text-xs text-pizarra">
                  {historial.map((h) => (
                    <li key={h.id} className="rounded-xl bg-fondo px-3 py-2">
                      <span className="font-semibold text-tinta">{h.accion.replace(/_/g, " ")}</span> · {h.actor}{" "}
                      · {fecha(h.creadoEn, true)}
                      {h.motivo && <p className="mt-0.5 text-pizarra">{h.motivo}</p>}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </article>
        )}
      </div>
    </div>
  );
}
