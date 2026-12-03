import { Search } from "lucide-react";
import type { FiltroUsuarios } from "./types";

const FILTROS: { valor: FiltroUsuarios; label: string }[] = [
  { valor: "todos", label: "Todos" },
  { valor: "estudiantes", label: "Estudiantes" },
  { valor: "empresas", label: "Empresas" },
  { valor: "suspendidos", label: "Suspendidos" },
];

interface Props {
  busqueda: string;
  onBusqueda: (valor: string) => void;
  filtro: FiltroUsuarios;
  onFiltro: (valor: FiltroUsuarios) => void;
}

export function UsuariosFiltros({ busqueda, onBusqueda, filtro, onFiltro }: Props) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <label className="relative w-full lg:max-w-md">
        <span className="sr-only">Buscar por nombre o correo</span>
        <Search
          aria-hidden
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#8A8AA3]"
        />
        <input
          type="search"
          value={busqueda}
          onChange={(e) => onBusqueda(e.target.value)}
          placeholder="Buscar por nombre o correo"
          className="h-11 w-full rounded-full border border-[#CFCDE3] bg-white pl-10 pr-4 text-[14px] text-[#12122B] placeholder:text-[#8A8AA3] outline-none focus:border-[#3730A3] focus:ring-2 focus:ring-[#3730A3]/20"
        />
      </label>

      <div role="group" aria-label="Filtrar usuarios" className="flex flex-wrap gap-2">
        {FILTROS.map(({ valor, label }) => {
          const activo = filtro === valor;
          return (
            <button
              key={valor}
              type="button"
              aria-pressed={activo}
              onClick={() => onFiltro(valor)}
              className={`h-10 rounded-xl border-2 px-4 text-[14px] font-semibold transition-colors ${
                activo
                  ? "border-[#3730A3] bg-[#3730A3] text-white"
                  : "border-[#3730A3] bg-white text-[#3730A3] hover:bg-[#EEEDFC]"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
