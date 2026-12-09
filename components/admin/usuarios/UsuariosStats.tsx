import type { ResumenUsuarios } from "./types";

const nf = new Intl.NumberFormat("es-MX");

export function UsuariosStats({ resumen }: { resumen: ResumenUsuarios }) {
  const tarjetas = [
    { label: "Total", valor: resumen.total, color: "text-[#3730A3]" },
    { label: "Estudiantes", valor: resumen.estudiantes, color: "text-[#3730A3]" },
    { label: "Empresas", valor: resumen.empresas, color: "text-[#3730A3]" },
    { label: "Suspendidos", valor: resumen.suspendidos, color: "text-[#B42318]" },
  ];

  return (
    <section aria-label="Resumen de usuarios" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {tarjetas.map(({ label, valor, color }) => (
        <div key={label} className="rounded-2xl border border-[#E4E3F1] bg-white px-5 py-4">
          <p className="text-[14px] text-[#4A4A68]">{label}</p>
          <p
            className={`mt-1 text-[32px] font-bold leading-tight ${color} [font-family:var(--font-talented-grotesk),Arial,sans-serif]`}
          >
            {nf.format(valor)}
          </p>
        </div>
      ))}
    </section>
  );
}
