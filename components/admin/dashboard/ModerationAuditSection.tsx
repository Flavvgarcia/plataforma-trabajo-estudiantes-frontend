import { AuditItem, ModerationItem } from "./types";

interface ModerationAuditSectionProps {
  moderationItems: ModerationItem[];
  auditItems: AuditItem[];
}

export function ModerationAuditSection({
  moderationItems,
  auditItems,
}: ModerationAuditSectionProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Moderación */}
      <section
        aria-labelledby="moderation-title"
        className="rounded-2xl border border-linea bg-white p-6 shadow-2xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="moderation-title"
            className="text-base font-bold text-tinta [font-family:var(--font-talented-grotesk),Arial,sans-serif]"
          >
            Moderación
          </h2>

          <button
            type="button"
            className="cursor-pointer rounded-xl border border-marca px-3.5 py-1.5 text-xs font-semibold text-marca transition-colors hover:bg-tinte"
          >
            Ir a moderación
          </button>
        </div>

        {moderationItems.length === 0 ? (
          <p className="mt-4 text-sm text-[#6B7280]">
            No hay reportes pendientes de moderación.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[380px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-linea text-xs font-medium text-[#8B8BA7]">
                  <th className="py-3 pr-4 font-medium">Tipo</th>
                  <th className="px-4 py-3 font-medium">Detalle</th>
                  <th className="py-3 pl-4 text-right font-medium">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EFF8]">
                {moderationItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF9FE]">
                    <td className="py-3.5 pr-4 font-medium text-tinta">
                      {item.type}
                    </td>
                    <td className="px-4 py-3.5 text-pizarra">{item.detail}</td>
                    <td className="py-3.5 pl-4 text-right">
                      <button
                        type="button"
                        className="cursor-pointer rounded-lg border border-marca px-3 py-1 text-xs font-semibold text-marca transition-colors hover:bg-tinte"
                      >
                        {item.actionText}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Auditoría reciente */}
      <section
        aria-labelledby="audit-title"
        className="rounded-2xl border border-linea bg-white p-6 shadow-2xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="audit-title"
            className="text-base font-bold text-tinta [font-family:var(--font-talented-grotesk),Arial,sans-serif]"
          >
            Auditoría reciente
          </h2>

          <button
            type="button"
            className="cursor-pointer rounded-xl border border-marca px-3.5 py-1.5 text-xs font-semibold text-marca transition-colors hover:bg-tinte"
          >
            Ver registro completo
          </button>
        </div>

        {auditItems.length === 0 ? (
          <p className="mt-4 text-sm text-[#6B7280]">
            No hay eventos de auditoría registrados todavía.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[380px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-linea text-xs font-medium text-[#8B8BA7]">
                  <th className="py-3 pr-4 font-medium">Quién</th>
                  <th className="px-4 py-3 font-medium">Acción</th>
                  <th className="py-3 pl-4 text-right font-medium">Cuándo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EFF8]">
                {auditItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF9FE]">
                    <td className="py-3.5 pr-4 font-medium text-tinta">
                      {item.actor}
                    </td>
                    <td className="px-4 py-3.5 text-pizarra">{item.action}</td>
                    <td className="py-3.5 pl-4 text-right text-[#6B7280]">
                      {item.timestamp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
