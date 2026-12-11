import type { ResumenUsuarios } from "./types";

const nf = new Intl.NumberFormat("es-MX");

export function UsuariosStats({ resumen }: { resumen: ResumenUsuarios | null }) {
  const tarjetas = [
    { label: "Total", valor: resumen?.total, color: "text-marca" },
    { label: "Estudiantes", valor: resumen?.estudiantes, color: "text-marca" },
    { label: "Empresas", valor: resumen?.empresas, color: "text-marca" },
    { label: "Suspendidos", valor: resumen?.suspendidos, color: "text-[#B42318]" },
  ];

  return (
    <section aria-label="Resumen de usuarios" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {tarjetas.map(({ label, valor, color }) => (
        <div key={label} className="rounded-2xl border border-linea bg-white px-5 py-4">
          <p className="text-[14px] text-pizarra">{label}</p>
          <p
            className={`mt-1 text-[28px] font-bold leading-tight ${color} [font-family:var(--font-talented-grotesk),Arial,sans-serif]`}
          >
            {valor === undefined ? (
              <span aria-label="Cargando" className="esqueleto inline-block h-8 w-14 rounded-lg align-middle" />
            ) : (
              nf.format(valor)
            )}
          </p>
        </div>
      ))}
    </section>
  );
}
