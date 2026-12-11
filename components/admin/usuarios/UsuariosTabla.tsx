import { FilasEsqueleto } from "@/components/ui/FilasEsqueleto";
import { ESTILO_ESTADO, ETIQUETA_ROL, fechaCorta } from "./formato";
import type { UsuarioAdmin } from "./types";

interface Props {
  usuarios: UsuarioAdmin[];
  cargando?: boolean;
  seleccionadoId: string | null;
  onSeleccionar: (id: string) => void;
  desde: number;
  hasta: number;
  total: number;
  onAnterior: () => void;
  onSiguiente: () => void;
  puedeAnterior: boolean;
  puedeSiguiente: boolean;
}

const nf = new Intl.NumberFormat("es-MX");

export function UsuariosTabla({
  usuarios,
  cargando = false,
  seleccionadoId,
  onSeleccionar,
  desde,
  hasta,
  total,
  onAnterior,
  onSiguiente,
  puedeAnterior,
  puedeSiguiente,
}: Props) {
  return (
    <section className={`min-w-0 transition-opacity ${cargando && usuarios.length > 0 ? "opacity-60" : ""} rounded-2xl border border-linea bg-white p-4 sm:p-5`}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-[14px]">
          <thead>
            <tr className="border-b border-linea text-[13px] font-semibold text-pizarra">
              <th scope="col" className="px-2 py-3">Usuario</th>
              <th scope="col" className="px-2 py-3">Tipo</th>
              <th scope="col" className="px-2 py-3">Registro</th>
              <th scope="col" className="px-2 py-3">Perfil completo</th>
              <th scope="col" className="px-2 py-3">Estado</th>
            </tr>
          </thead>
          <tbody aria-busy={cargando}>
            {usuarios.length === 0 && cargando && (
              <FilasEsqueleto anchos={["w-36", "w-20", "w-14", "w-24", "w-16"]} filas={5} celda="px-2 py-4" />
            )}
            {usuarios.length === 0 && !cargando && (
              <tr>
                <td colSpan={5} className="px-3 py-10 text-center text-pizarra">
                  No hay usuarios que coincidan con la búsqueda.
                </td>
              </tr>
            )}
            {usuarios.map((u) => {
              const estado = ESTILO_ESTADO[u.estado];
              const seleccionado = u.id === seleccionadoId;
              return (
                <tr
                  key={u.id}
                  tabIndex={0}
                  aria-current={seleccionado ? "true" : undefined}
                  aria-label={`Ver detalle de ${u.nombre}`}
                  onClick={() => onSeleccionar(u.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSeleccionar(u.id);
                    }
                  }}
                  className={`cursor-pointer border-b border-linea outline-none transition-colors last:border-b-0 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-marca ${
                    seleccionado ? "bg-tinte" : "hover:bg-fondo"
                  }`}
                >
                  <td className="px-2 py-3">
                    <p className="font-semibold text-tinta">{u.nombre}</p>
                    <p className="text-[13px] text-pizarra">{u.correo}</p>
                  </td>
                  <td className="px-2 py-3 text-tinta">{ETIQUETA_ROL[u.rol]}</td>
                  <td className="whitespace-nowrap px-2 py-3 text-tinta">{fechaCorta(u.creado_en)}</td>
                  <td className="px-2 py-3">
                    {u.perfil_completo === null ? (
                      <span className="text-[#8A8AA3]" aria-label="No aplica">—</span>
                    ) : (
                      <div
                        role="progressbar"
                        aria-valuenow={u.perfil_completo}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Perfil completo al ${u.perfil_completo}%`}
                        className="h-2 w-20 xl:w-24 overflow-hidden rounded-full bg-linea"
                      >
                        <div className="h-full rounded-full bg-marca" style={{ width: `${u.perfil_completo}%` }} />
                      </div>
                    )}
                  </td>
                  <td className="px-2 py-3">
                    <span className={`inline-flex rounded-full px-3 py-1 text-[13px] font-semibold ${estado.className}`}>
                      {estado.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-pizarra">
          {cargando && total === 0 ? <span aria-label="Cargando" className="esqueleto inline-block h-3 w-28 rounded-full align-middle" /> : total === 0 ? "Sin resultados" : `Mostrando ${desde}–${hasta} de ${nf.format(total)}`}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onAnterior}
            disabled={!puedeAnterior}
            className="rounded-xl border-2 border-pizarra px-4 py-1.5 text-[14px] font-semibold text-pizarra hover:bg-fondo disabled:cursor-not-allowed disabled:opacity-40"
          >
            Anterior
          </button>
          <button
            type="button"
            onClick={onSiguiente}
            disabled={!puedeSiguiente}
            className="rounded-xl border-2 border-marca px-4 py-1.5 text-[14px] font-semibold text-marca hover:bg-tinte disabled:cursor-not-allowed disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </section>
  );
}
