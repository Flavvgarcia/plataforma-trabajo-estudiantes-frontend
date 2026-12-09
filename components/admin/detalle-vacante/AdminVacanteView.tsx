"use client";

import {
  AlertTriangle,
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  Users,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  cambiarEstadoAdminVacante,
  listarAdminVacantes,
  obtenerAdminVacanteDetalle,
} from "./adminVacantesService";
import {
  ESTADO_META,
  MOCK_ADMIN_VACANTES,
  type AdminVacante,
  type AdminVacanteEstado,
} from "./mockAdminVacantes";

type Filter = "todas" | AdminVacanteEstado;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "reportada", label: "Reportadas" },
  { value: "pendiente", label: "En revisión" },
  { value: "activa", label: "Activas" },
  { value: "retirada", label: "Retiradas" },
];

export function AdminVacanteView() {
  const [vacantes, setVacantes] = useState<AdminVacante[]>(MOCK_ADMIN_VACANTES);
  const [fromApi, setFromApi] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("todas");
  const [selectedId, setSelectedId] = useState(MOCK_ADMIN_VACANTES[0].id);
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    listarAdminVacantes().then(({ vacantes: data, fromApi: live }) => {
      if (!active) return;
      setVacantes(data);
      setFromApi(live);
      if (data.length > 0) setSelectedId(data[0].id);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!fromApi || !selectedId) return;
    let active = true;
    obtenerAdminVacanteDetalle(selectedId).then((detail) => {
      if (!active || !detail) return;
      setVacantes((prev) =>
        prev.map((v) =>
          v.id === selectedId
            ? {
                ...v,
                descripcion: detail.descripcion,
                habilidades: detail.habilidades,
                empresaVerificada: detail.empresaVerificada,
              }
            : v
        )
      );
    });
    return () => {
      active = false;
    };
  }, [fromApi, selectedId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vacantes.filter((v) => {
      if (filter !== "todas" && v.estado !== filter) return false;
      if (!q) return true;
      return `${v.id} ${v.titulo} ${v.empresa} ${v.ubicacion}`
        .toLowerCase()
        .includes(q);
    });
  }, [vacantes, query, filter]);

  const selected =
    filtered.find((v) => v.id === selectedId) ?? filtered[0] ?? null;

  const stats = [
    {
      label: "Activas",
      value: vacantes.filter((v) => v.estado === "activa").length,
      color: "text-[#15803D]",
    },
    {
      label: "Por atender",
      value: vacantes.filter(
        (v) => v.estado === "reportada" || v.estado === "pendiente"
      ).length,
      color: "text-[#B45309]",
    },
    {
      label: "Retiradas",
      value: vacantes.filter((v) => v.estado === "retirada").length,
      color: "text-[#4A4A68]",
    },
  ];

  async function applyAction(
    targetId: string,
    nuevoEstado: AdminVacanteEstado,
    accion: string,
    requireNote = false
  ) {
    const cleanNote = note.trim();
    if (requireNote && !cleanNote) {
      setError("Agrega un motivo breve antes de retirar o pedir corrección.");
      return;
    }

    if (fromApi) {
      const res = await cambiarEstadoAdminVacante(
        targetId,
        nuevoEstado,
        cleanNote || accion
      );
      if (!res.ok) {
        setError(res.error ?? "No se pudo actualizar la vacante.");
        return;
      }
    }

    const fecha = new Intl.DateTimeFormat("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date());

    setVacantes((prev) =>
      prev.map((v) =>
        v.id !== targetId
          ? v
          : {
              ...v,
              estado: nuevoEstado,
              reporte: nuevoEstado === "activa" ? undefined : v.reporte,
              historial: [
                {
                  id: `h-${Date.now()}`,
                  fecha,
                  autor: "Administrador",
                  accion,
                  nota: cleanNote || undefined,
                },
                ...v.historial,
              ],
            }
      )
    );
    setNote("");
    setError("");
    setNotice(`${accion} (${targetId}).`);
  }

  return (
    <div lang="es" className="mx-auto w-full max-w-6xl text-[#12122B]">
      <header className="mb-4">
        <h1 className="text-[28px] leading-tight font-bold tracking-tight">
          Detalle de vacante
        </h1>
        <p className="mt-1 text-sm text-[#4A4A68]">
          Revisa publicaciones de empresas, atiende reportes y valida su vigencia.
        </p>
      </header>

      <dl className="mb-4 grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-[#E4E3F1] bg-white p-3.5"
          >
            <dt className="text-xs font-medium text-[#4A4A68] sm:text-sm">
              {s.label}
            </dt>
            <dd className={`mt-1 text-2xl font-bold ${s.color}`}>{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filtrar vacantes por estado"
          className="flex flex-wrap gap-2"
        >
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => {
                setFilter(f.value);
                setError("");
              }}
              className="cursor-pointer rounded-xl border border-[#E4E3F1] bg-white px-3 py-1.5 text-sm font-medium text-[#4A4A68] transition hover:bg-[#EEEDFC] aria-pressed:border-[#3730A3] aria-pressed:bg-[#3730A3] aria-pressed:text-white"
            >
              {f.label}
            </button>
          ))}
        </div>

        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Buscar vacante o empresa</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4A4A68]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar vacante o empresa..."
            className="w-full rounded-xl border border-[#E4E3F1] bg-white py-2 pr-3 pl-9 text-sm text-[#12122B] placeholder:text-[#6B6A8A] focus:border-[#3730A3] focus:outline-none"
          />
        </label>
      </div>

      <p
        role="status"
        className="mb-4 rounded-xl bg-[#EEEDFC] px-3.5 py-2 text-sm font-medium text-[#3730A3] empty:hidden"
      >
        {notice}
      </p>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <section aria-label="Listado de vacantes" className="grid gap-2.5">
          {filtered.map((v) => {
            const meta = ESTADO_META[v.estado];
            const isSelected = selected?.id === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setSelectedId(v.id);
                  setError("");
                }}
                aria-current={isSelected ? "true" : undefined}
                className={`w-full cursor-pointer rounded-2xl border bg-white p-4 text-left transition ${
                  isSelected
                    ? "border-[#3730A3] ring-1 ring-inset ring-[#3730A3]"
                    : "border-[#E4E3F1] hover:border-[#3730A3]/50"
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#4A4A68]">
                    {v.id}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.bg} ${meta.text} ${meta.border}`}
                  >
                    {meta.label}
                  </span>
                </div>
                <p className="font-bold text-[#12122B]">{v.titulo}</p>
                <p className="mt-0.5 text-sm text-[#4A4A68]">{v.empresa}</p>
                <p className="mt-2 text-xs text-[#6B6A8A]">
                  {v.modalidad} · {v.postulaciones} postulaciones
                </p>
              </button>
            );
          })}

          {filtered.length === 0 && (
            <p className="rounded-2xl border border-[#E4E3F1] bg-white p-5 text-sm text-[#4A4A68]">
              No hay vacantes que coincidan con el filtro actual.
            </p>
          )}
        </section>

        {selected && (
          <article
            aria-label={`Detalle de ${selected.titulo}`}
            className="rounded-2xl border border-[#E4E3F1] bg-white p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E3F1] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#4A4A68]">
                    {selected.id}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ESTADO_META[selected.estado].bg} ${ESTADO_META[selected.estado].text} ${ESTADO_META[selected.estado].border}`}
                  >
                    {ESTADO_META[selected.estado].label}
                  </span>
                </div>
                <h2 className="mt-1 text-xl font-bold text-[#12122B]">
                  {selected.titulo}
                </h2>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-[#4A4A68]">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  {selected.empresa}
                  {selected.empresaVerificada && (
                    <BadgeCheck
                      className="h-4 w-4 text-[#3730A3]"
                      aria-label="Empresa verificada"
                    />
                  )}
                </p>
              </div>
              <p className="text-sm font-semibold text-[#12122B]">
                {selected.salario}
              </p>
            </div>

            {selected.reporte && (
              <div className="mt-4 rounded-xl border border-[#FDE68A] bg-[#FFF8EA] p-3.5 text-sm text-[#5C3600]">
                <p className="flex items-center gap-1.5 font-semibold text-[#B45309]">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  {selected.reporte.motivo} · {selected.reporte.reportadoPor}
                </p>
                <p className="mt-1">{selected.reporte.detalle}</p>
              </div>
            )}

            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div className="rounded-xl bg-[#F7F6FC] p-3">
                <dt className="flex items-center gap-1 text-xs text-[#4A4A68]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Ubicación
                </dt>
                <dd className="mt-1 font-semibold">{selected.ubicacion}</dd>
              </div>
              <div className="rounded-xl bg-[#F7F6FC] p-3">
                <dt className="flex items-center gap-1 text-xs text-[#4A4A68]">
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  Modalidad
                </dt>
                <dd className="mt-1 font-semibold">
                  {selected.modalidad} · {selected.tipo}
                </dd>
              </div>
              <div className="rounded-xl bg-[#F7F6FC] p-3">
                <dt className="flex items-center gap-1 text-xs text-[#4A4A68]">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Cierre
                </dt>
                <dd className="mt-1 font-semibold">{selected.cierre}</dd>
              </div>
              <div className="rounded-xl bg-[#F7F6FC] p-3">
                <dt className="flex items-center gap-1 text-xs text-[#4A4A68]">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  Postulaciones
                </dt>
                <dd className="mt-1 font-semibold">{selected.postulaciones}</dd>
              </div>
            </dl>

            <section className="mt-5">
              <h3 className="text-sm font-bold text-[#12122B]">Descripción</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4A4A68]">
                {selected.descripcion}
              </p>
            </section>

            <section className="mt-4">
              <h3 className="text-sm font-bold text-[#12122B]">
                Habilidades solicitadas
              </h3>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {selected.habilidades.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full bg-[#EEEDFC] px-3 py-1 text-xs font-semibold text-[#2E2785]"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-5 border-t border-[#E4E3F1] pt-4">
              <label
                htmlFor="admin-vacante-nota"
                className="block text-sm font-bold text-[#12122B]"
              >
                Nota de revisión
              </label>
              <textarea
                id="admin-vacante-nota"
                rows={2}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Motivo para la empresa o registro interno (obligatorio al pedir corrección o retirar)..."
                className="mt-1.5 w-full rounded-xl border border-[#E4E3F1] bg-[#F7F6FC] p-2.5 text-sm text-[#12122B] placeholder:text-[#6B6A8A] focus:border-[#3730A3] focus:bg-white focus:outline-none"
              />
              {error && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-[#B42318]">
                  {error}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    applyAction(selected.id, "activa", "Vacante aprobada")
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#3730A3] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-[#2E2785]"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Aprobar / Mantener activa
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applyAction(
                      selected.id,
                      "pendiente",
                      "Corrección solicitada",
                      true
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E4E3F1] bg-white px-3.5 py-2 text-sm font-semibold text-[#12122B] transition hover:bg-[#EEEDFC]"
                >
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  Solicitar corrección
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applyAction(selected.id, "retirada", "Vacante retirada", true)
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-sm font-semibold text-[#B42318] transition hover:bg-[#FEE2E2]"
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  Retirar vacante
                </button>
              </div>
            </section>

            <section className="mt-5 border-t border-[#E4E3F1] pt-4">
              <h3 className="text-sm font-bold text-[#12122B]">
                Historial de revisión
              </h3>
              <ol className="mt-2 grid gap-2 text-xs text-[#4A4A68]">
                {selected.historial.map((h) => (
                  <li
                    key={h.id}
                    className="rounded-xl bg-[#F7F6FC] px-3 py-2"
                  >
                    <span className="font-semibold text-[#12122B]">
                      {h.accion}
                    </span>{" "}
                    · {h.autor} · {h.fecha}
                    {h.nota && <p className="mt-0.5 text-[#4A4A68]">{h.nota}</p>}
                  </li>
                ))}
              </ol>
            </section>
          </article>
        )}
      </div>
    </div>
  );
}
