"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { candidates, type CandidateStatus } from "./data";

type StatusFilter = "todos" | CandidateStatus;

const statusLabels: Record<CandidateStatus, string> = {
  nuevo: "Nuevo",
  guardado: "Guardado",
  descartado: "Descartado",
};

const statusStyles: Record<CandidateStatus, string> = {
  nuevo: "bg-[#EEEDFC] text-[#2E2785]",
  guardado: "bg-[#EEF8F0] text-[#14532D]",
  descartado: "bg-[#FDECEC] text-[#B42318]",
};

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "nuevo", label: "Nuevos" },
  { value: "guardado", label: "Guardados" },
  { value: "descartado", label: "Descartados" },
];

export function CandidatosView() {
  const [query, setQuery] = useState("");
  const [vacancy, setVacancy] = useState("todas");
  const [status, setStatus] = useState<StatusFilter>("todos");

  const vacancies = useMemo(
    () => [...new Set(candidates.map((candidate) => candidate.vacancy))],
    [],
  );

  const filteredCandidates = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");

    return candidates.filter((candidate) => {
      const matchesQuery =
        !normalizedQuery ||
        `${candidate.name} ${candidate.headline} ${candidate.vacancy} ${candidate.profile?.skills.join(" ") ?? ""}`
          .toLocaleLowerCase("es")
          .includes(normalizedQuery);
      const matchesVacancy =
        vacancy === "todas" || candidate.vacancy === vacancy;
      const matchesStatus = status === "todos" || candidate.status === status;

      return matchesQuery && matchesVacancy && matchesStatus;
    });
  }, [query, status, vacancy]);

  return (
    <div className="w-full text-[#12122B]">
      <div className="w-full">
        <header className="mb-5">
          <h1 className="text-4xl leading-tight font-bold [font-family:var(--font-talented-grotesk,var(--font-geist-sans)),Arial,sans-serif]">
            Candidatos
          </h1>
          <p className="mt-1 text-[13px] leading-5 text-[#4A4A68]">
            Solo ves lo que cada estudiante decidió compartir
          </p>
        </header>

        <section aria-label="Buscar y filtrar candidatos">
          <div className="mb-4 flex flex-col gap-2.5 xl:flex-row xl:items-center">
            <label className="sr-only" htmlFor="candidate-search">
              Buscar por nombre o habilidad
            </label>
            <input
              id="candidate-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nombre o habilidad"
              className="min-h-11 w-full rounded-full border border-[#8B89A6] bg-white px-4 text-[15px] outline-none placeholder:text-[#6B6A8A] focus-visible:border-[#3730A3] focus-visible:ring-2 focus-visible:ring-[#3730A3]/20 xl:w-[280px]"
            />

            <label className="relative block w-full xl:w-auto">
              <span className="sr-only">Filtrar por vacante</span>
              <select
                value={vacancy}
                onChange={(event) => setVacancy(event.target.value)}
                className="min-h-11 w-full appearance-none rounded-xl border-2 border-[#3730A3] bg-white py-2 pl-4 pr-10 text-[15px] font-bold whitespace-nowrap text-[#3730A3] outline-none focus-visible:ring-2 focus-visible:ring-[#3730A3]/20 xl:w-[220px]"
              >
                <option value="todas">Todas las vacantes</option>
                {vacancies.map((vacancyName) => (
                  <option key={vacancyName} value={vacancyName}>
                    {vacancyName}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#3730A3]"
              />
            </label>

            <div
              aria-label="Filtrar por estado"
              className="flex flex-wrap gap-2"
              role="group"
            >
              {statusFilters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={status === filter.value}
                  onClick={() => setStatus(filter.value)}
                  className={`min-h-11 rounded-xl border-2 px-4 text-[15px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3] ${
                    status === filter.value
                      ? "border-[#3730A3] bg-[#3730A3] text-white"
                      : "border-[#3730A3] bg-white text-[#3730A3] hover:bg-[#EEEDFC]"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E4E3F1] bg-white shadow-sm">
            <div className="overflow-x-auto px-3 sm:px-4">
              <table className="w-full min-w-[590px] table-fixed border-collapse text-left">
                <caption className="sr-only">
                  Candidatos que compartieron su perfil con la empresa
                </caption>
                <colgroup>
                  <col className="w-[26%]" />
                  <col className="w-[14%]" />
                  <col className="w-[15%]" />
                  <col className="w-[16%]" />
                  <col className="w-[12%]" />
                  <col className="w-[17%]" />
                </colgroup>
                <thead>
                  <tr className="h-10 border-b border-[#E4E3F1] text-[13px] font-bold text-[#4A4A68]">
                    <th scope="col" className="px-1.5 pt-3 pb-2">
                      Candidato
                    </th>
                    <th scope="col" className="px-1.5 pt-3 pb-2">
                      Vacante
                    </th>
                    <th scope="col" className="px-1.5 pt-3 pb-2">
                      Match
                    </th>
                    <th scope="col" className="px-1.5 pt-3 pb-2">
                      Compartió
                    </th>
                    <th scope="col" className="px-1.5 pt-3 pb-2">
                      Estado
                    </th>
                    <th scope="col" className="px-1.5 pt-3 pb-2 text-right">
                      Acción
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCandidates.map((candidate) => (
                    <tr
                      key={candidate.id}
                      className="h-[58px] border-b border-[#E4E3F1] last:border-b-0"
                    >
                      <th scope="row" className="px-1.5 py-2 font-normal">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEEDFC] text-xs font-bold text-[#3730A3]">
                            {candidate.initials}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-[15px] font-bold text-[#12122B]">
                              {candidate.name}
                            </span>
                            <span className="mt-0.5 block truncate text-[13px] text-[#4A4A68]">
                              {candidate.headline}
                            </span>
                          </span>
                        </div>
                      </th>
                      <td
                        className="truncate px-1.5 py-2 text-[15px]"
                        title={candidate.vacancy}
                      >
                        {candidate.vacancy}
                      </td>
                      <td className="px-1.5 py-2">
                        <div
                          className="flex items-center gap-1.5"
                          aria-label={`Coincidencia del ${candidate.match} por ciento`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-10 shrink-0 overflow-hidden rounded-full bg-[#E4E3F1]"
                          >
                            <span
                              className="block h-full rounded-full bg-[#3730A3]"
                              style={{ width: `${candidate.match}%` }}
                            />
                          </span>
                          <span className="whitespace-nowrap text-[13px] font-bold">
                            {candidate.match} %
                          </span>
                        </div>
                      </td>
                      <td
                        className="truncate px-1.5 py-2 text-[14px]"
                        title={candidate.shared}
                      >
                        {candidate.shared}
                      </td>
                      <td className="px-1.5 py-2">
                        <span
                          className={`inline-flex min-h-6 items-center rounded-full px-1.5 text-xs font-bold ${statusStyles[candidate.status]}`}
                        >
                          {statusLabels[candidate.status]}
                        </span>
                      </td>
                      <td className="px-1.5 py-2 text-right">
                        <Link
                          href={`/empresa/candidatos/${candidate.id}`}
                          className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-xl border-2 border-[#3730A3] px-3 text-[15px] font-bold text-[#3730A3] transition-colors hover:bg-[#EEEDFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
                        >
                          Ver perfil
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {filteredCandidates.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center">
                        <p className="font-semibold">
                          No encontramos candidatos con esos filtros
                        </p>
                        <p className="mt-1 text-sm text-[#4A4A68]">
                          Prueba con otra búsqueda o selecciona un estado
                          diferente.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 px-4 py-3 text-[13px] text-[#4A4A68] sm:flex-row sm:items-center sm:justify-between">
              <p aria-live="polite" role="status">
                Mostrando{" "}
                {filteredCandidates.length > 0
                  ? `1–${filteredCandidates.length}`
                  : "0"}{" "}
                de {filteredCandidates.length} candidatos
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled
                  className="min-h-11 rounded-xl border-2 border-[#8B89A6] px-3 text-[15px] font-semibold text-[#4A4A68] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  disabled
                  className="min-h-11 rounded-xl border-2 border-[#3730A3] px-3 text-[15px] font-semibold text-[#3730A3] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
