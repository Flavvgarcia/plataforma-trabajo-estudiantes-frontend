"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FilasEsqueleto } from "@/components/ui/FilasEsqueleto";
import { listarEmpresaVacantes } from "@/components/empresa/vacantes/empresaVacantesService";
import type { EmpresaVacante } from "@/components/empresa/vacantes/modelo";
import {
  cambiarSeguimiento,
  iniciales,
  listarCandidatos,
  titular,
  type Candidato,
  type EstadoSeguimiento,
  type ListaCandidatos,
} from "./candidatosService";

type StatusFilter = "todos" | "postulados" | EstadoSeguimiento;

export const statusLabels: Record<EstadoSeguimiento, string> = {
  nuevo: "Nuevo",
  guardado: "Guardado",
  descartado: "Descartado",
};

export const statusStyles: Record<EstadoSeguimiento, string> = {
  nuevo: "bg-tinte text-marca-oscuro",
  guardado: "bg-[#EEF8F0] text-[#14532D]",
  descartado: "bg-[#FDECEC] text-[#B42318]",
};

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "postulados", label: "Se postularon" },
  { value: "nuevo", label: "Nuevos" },
  { value: "guardado", label: "Guardados" },
  { value: "descartado", label: "Descartados" },
];

export function CandidatosView() {
  const [query, setQuery] = useState("");
  const [vacancy, setVacancy] = useState("todas");
  const [status, setStatus] = useState<StatusFilter>("todos");
  const [vacantes, setVacantes] = useState<EmpresaVacante[]>([]);
  const [datos, setDatos] = useState<ListaCandidatos | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    listarEmpresaVacantes()
      .then(setVacantes)
      .catch(() => setVacantes([]));
  }, []);

  useEffect(() => {
    const control = new AbortController();
    listarCandidatos({ vacanteId: vacancy === "todas" ? undefined : vacancy }, control.signal)
      .then((d) => {
        setDatos(d);
        setError(null);
      })
      .catch((e: unknown) => {
        if (!control.signal.aborted) setError(e instanceof Error ? e.message : "No se pudieron cargar los candidatos.");
      });
    return () => control.abort();
  }, [vacancy, intento]);

  const filtrados = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("es");
    return (datos?.candidatos ?? []).filter((c) => {
      if (status === "postulados" ? !c.postuladoEn : status !== "todos" && c.seguimiento !== status) return false;
      return !q || `${c.nombre} ${c.carrera ?? ""} ${c.institucion ?? ""} ${c.vacante}`.toLocaleLowerCase("es").includes(q);
    });
  }, [datos, query, status]);

  const conteo = useMemo(() => {
    const base: Record<Exclude<StatusFilter, "todos">, number> = { postulados: 0, nuevo: 0, guardado: 0, descartado: 0 };
    for (const c of datos?.candidatos ?? []) {
      base[c.seguimiento] += 1;
      if (c.postuladoEn) base.postulados += 1;
    }
    return base;
  }, [datos]);

  async function marcar(c: Candidato, estado: EstadoSeguimiento) {
    const previo = c.seguimiento;
    const actualizar = (s: EstadoSeguimiento) =>
      setDatos((d) =>
        d
          ? {
              ...d,
              candidatos: d.candidatos.map((x) =>
                x.estudianteId === c.estudianteId && x.vacanteId === c.vacanteId ? { ...x, seguimiento: s } : x
              ),
            }
          : d
      );
    actualizar(estado);
    try {
      await cambiarSeguimiento(c.estudianteId, c.vacanteId, estado);
      setAviso(`${c.nombre}: ${statusLabels[estado].toLowerCase()}.`);
    } catch (e) {
      actualizar(previo);
      setAviso(e instanceof Error ? e.message : "No se pudo guardar el seguimiento.");
    }
  }

  return (
    <div className="w-full text-tinta">
      <header className="mb-5">
        <h1 className="text-4xl leading-tight font-bold [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
          Candidatos
        </h1>
        <p className="mt-1 text-[13px] leading-5 text-pizarra">
          Estudiantes que coinciden con tus vacantes; primero quienes ya se postularon. Solo ves lo que cada uno decidió compartir.
        </p>
      </header>

      <section aria-label="Buscar y filtrar candidatos">
        <div className="mb-4 flex flex-col gap-2.5 xl:flex-row xl:items-center">
          <label className="sr-only" htmlFor="candidate-search">
            Buscar por nombre, carrera o vacante
          </label>
          <input
            id="candidate-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nombre, carrera o vacante"
            className="min-h-11 w-full rounded-full border border-[#8B89A6] bg-white px-4 text-[15px] outline-none placeholder:text-[#6B6A8A] focus-visible:border-marca focus-visible:ring-2 focus-visible:ring-marca/20 xl:w-[280px]"
          />

          <label className="relative block w-full xl:w-auto">
            <span className="sr-only">Filtrar por vacante</span>
            <select
              value={vacancy}
              onChange={(event) => setVacancy(event.target.value)}
              className="min-h-11 w-full appearance-none rounded-xl border-2 border-marca bg-white py-2 pr-10 pl-4 text-[15px] font-bold whitespace-nowrap text-marca outline-none xl:w-[240px]"
            >
              <option value="todas">Todas las vacantes</option>
              {vacantes.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.titulo}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-marca"
            />
          </label>

          <div aria-label="Filtrar por estado" className="flex flex-wrap gap-2" role="group">
            {statusFilters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                aria-pressed={status === filter.value}
                onClick={() => setStatus(filter.value)}
                className={`min-h-11 rounded-xl border-2 border-marca px-4 text-[15px] font-bold transition-colors ${
                  status === filter.value ? "bg-marca text-white" : "bg-white text-marca hover:bg-tinte"
                }`}
              >
                {filter.label}
                {filter.value !== "todos" ? ` · ${conteo[filter.value]}` : ""}
              </button>
            ))}
          </div>
        </div>

        <p role="status" className="mb-3 rounded-xl bg-tinte px-4 py-2 text-[13px] text-marca empty:hidden">
          {aviso}
        </p>

        {error ? (
          <div role="alert" className="rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-5 text-sm text-[#7A271A]">
            <p className="font-semibold">{error}</p>
            <button type="button" onClick={() => setIntento((n) => n + 1)} className="mt-2 font-semibold text-marca underline">
              Reintentar
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-linea bg-white shadow-sm">
            <div className="overflow-x-auto px-3 sm:px-4">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <caption className="sr-only">Candidatos que coinciden con las vacantes de la empresa</caption>
                <thead>
                  <tr className="h-10 border-b border-linea text-[13px] font-bold text-pizarra">
                    <th scope="col" className="px-1.5 pt-3 pb-2">Candidato</th>
                    <th scope="col" className="px-1.5 pt-3 pb-2">Vacante</th>
                    <th scope="col" className="px-1.5 pt-3 pb-2">Match</th>
                    <th scope="col" className="px-1.5 pt-3 pb-2">Comparte</th>
                    <th scope="col" className="px-1.5 pt-3 pb-2">Estado</th>
                    <th scope="col" className="px-1.5 pt-3 pb-2">Acción</th>
                  </tr>
                </thead>
                <tbody aria-busy={datos === null}>
                  {datos === null && !error && (
                    <FilasEsqueleto anchos={["w-36", "w-32", "w-20", "w-24", "w-20", "w-20"]} filas={5} celda="px-1.5 py-4" />
                  )}
                  {filtrados.map((c) => (
                    <tr key={`${c.estudianteId}-${c.vacanteId}`} className="border-b border-[#ECEBF6] last:border-0">
                      <td className="px-1.5 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tinte text-xs font-bold text-marca">
                            {iniciales(c.nombre)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[15px] font-bold">{c.nombre}</p>
                            <p className="truncate text-[12px] text-pizarra">{titular(c)}</p>
                            {c.postuladoEn || c.invitadoEn ? (
                              <p className="mt-1 flex flex-wrap gap-1">
                                {c.postuladoEn ? (
                                  <span className="rounded-full bg-[#ECFDF3] px-2 py-0.5 text-[11px] font-bold text-[#067647]">Se postuló</span>
                                ) : null}
                                {c.invitadoEn && !c.postuladoEn ? (
                                  <span className="rounded-full bg-tinte px-2 py-0.5 text-[11px] font-bold text-marca">Invitado</span>
                                ) : null}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-1.5 py-3 text-[13px]">{c.vacante}</td>
                      <td className="px-1.5 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-16 overflow-hidden rounded-full bg-linea" aria-hidden="true">
                            <div className="h-full rounded-full bg-marca" style={{ width: `${c.porcentaje}%` }} />
                          </div>
                          <span className="text-[13px] font-bold">{c.porcentaje} %</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#6B6A8A]">
                          {c.brechas === 0 ? "Sin brechas" : c.brechas === 1 ? "1 brecha" : `${c.brechas} brechas`}
                        </p>
                      </td>
                      <td className="px-1.5 py-3 text-[12px] text-pizarra">
                        {[
                          c.insignias ? `${c.insignias} insignia${c.insignias === 1 ? "" : "s"}` : null,
                          c.comparteBigFive ? "Big Five" : null,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Perfil básico"}
                      </td>
                      <td className="px-1.5 py-3">
                        <label className="sr-only" htmlFor={`seg-${c.estudianteId}-${c.vacanteId}`}>
                          Estado de {c.nombre}
                        </label>
                        <select
                          id={`seg-${c.estudianteId}-${c.vacanteId}`}
                          value={c.seguimiento}
                          onChange={(e) => marcar(c, e.target.value as EstadoSeguimiento)}
                          className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${statusStyles[c.seguimiento]}`}
                        >
                          {(Object.keys(statusLabels) as EstadoSeguimiento[]).map((s) => (
                            <option key={s} value={s}>
                              {statusLabels[s]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-1.5 py-3">
                        <Link
                          href={`/empresa/candidatos/${c.estudianteId}?vacante=${c.vacanteId}`}
                          className="inline-flex min-h-9 items-center justify-center rounded-xl border-2 border-marca px-3 text-[13px] font-bold text-marca hover:bg-tinte"
                        >
                          Ver perfil
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {datos !== null && filtrados.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-1.5 py-8 text-center text-sm text-pizarra">
                        {datos.candidatos.length === 0
                          ? "Todavía no hay estudiantes que coincidan con tus vacantes vigentes."
                          : "No hay candidatos con esos filtros."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
