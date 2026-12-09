import { RecentVacancy, VacancyStatus } from "./types";

interface RecentVacanciesTableProps {
  vacancies: RecentVacancy[];
}

const statusStyles: Record<VacancyStatus, string> = {
  Activa: "bg-[#ECFDF5] text-[#059669]",
  Vencida: "bg-[#FEF3C7] text-[#D97706]",
  Reportada: "bg-[#FEE2E2] text-[#DC2626]",
  Pausada: "bg-[#EEEDFC] text-[#3730A3]",
  Retirada: "bg-[#F3F4F6] text-[#6B7280]",
};

export function RecentVacanciesTable({
  vacancies,
}: RecentVacanciesTableProps) {
  return (
    <section
      aria-labelledby="recent-vacancies-title"
      className="rounded-2xl border border-[#E4E3F1] bg-white p-6 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="recent-vacancies-title"
          className="text-base font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]"
        >
          Vacantes recientes
        </h2>

        <button
          type="button"
          className="cursor-pointer rounded-xl border border-[#3730A3] px-3.5 py-1.5 text-xs font-semibold text-[#3730A3] transition-colors hover:bg-[#EEEDFC]"
        >
          Ver todas las vacantes
        </button>
      </div>

      {vacancies.length === 0 ? (
        <p className="mt-4 text-sm text-[#6B7280]">
          No hay vacantes registradas todavía.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E4E3F1] text-xs font-medium text-[#8B8BA7]">
                <th className="py-3 pr-4 font-medium">Vacante</th>
                <th className="px-4 py-3 font-medium">Empresa</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Candidatos</th>
                <th className="px-4 py-3 font-medium">Vence</th>
                <th className="py-3 pl-4 text-right font-medium">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EFF8]">
              {vacancies.map((vacancy) => (
                <tr key={vacancy.id} className="hover:bg-[#FAF9FE]">
                  <td className="py-3.5 pr-4 font-medium text-[#12122B]">
                    {vacancy.title}
                  </td>
                  <td className="px-4 py-3.5 text-[#4A4A68]">
                    {vacancy.company}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold ${statusStyles[vacancy.status]}`}
                    >
                      {vacancy.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[#12122B]">
                    {vacancy.candidatesCount}
                  </td>
                  <td className="px-4 py-3.5 text-[#4A4A68]">
                    {vacancy.expirationDate}
                  </td>
                  <td className="py-3.5 pl-4 text-right">
                    <button
                      type="button"
                      className="cursor-pointer rounded-lg border border-[#3730A3] px-3 py-1 text-xs font-semibold text-[#3730A3] transition-colors hover:bg-[#EEEDFC]"
                    >
                      Ver detalle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
