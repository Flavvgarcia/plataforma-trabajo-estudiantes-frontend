import { type EventoAuditoria, formatearFechaAuditoria } from "./mockAuditoria";

interface TablaEventosProps {
  eventos: EventoAuditoria[];
  pagina: number;
  onPaginaChange: (pagina: number) => void;
  onVerDetalle: (evento: EventoAuditoria) => void;
}

const filasPorPagina = 8;
const formatoNumero = new Intl.NumberFormat("es-MX");
const columnas = [
  { nombre: "Fecha y hora", ancho: "w-[17.4%]" },
  { nombre: "Quién", ancho: "w-[12.7%]" },
  { nombre: "Acción", ancho: "w-[31.7%]" },
  { nombre: "Objeto", ancho: "w-[19%]" },
  { nombre: "Detalle", ancho: "w-[19.2%]" },
];
const estiloBoton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border-2 border-[#3730A3] bg-white px-3 text-[13px] leading-4 font-bold text-[#3730A3] hover:bg-[#EEEDFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3] disabled:cursor-default disabled:border-[#4A4A68] disabled:bg-white disabled:text-[#4A4A68] md:min-h-9";

function BotonDetalle({
  evento,
  onVerDetalle,
}: {
  evento: EventoAuditoria;
  onVerDetalle: TablaEventosProps["onVerDetalle"];
}) {
  return (
    <button
      type="button"
      aria-label={`Ver detalle de ${evento.objeto}`}
      aria-haspopup="dialog"
      onClick={() => onVerDetalle(evento)}
      className={`${estiloBoton} min-w-24`}
    >
      Ver detalle
    </button>
  );
}

export function TablaEventos({ eventos, pagina, onPaginaChange, onVerDetalle }: TablaEventosProps) {
  const total = eventos.length;
  const ultimaPagina = Math.max(1, Math.ceil(total / filasPorPagina));
  const paginaActual = Math.max(1, Math.min(pagina, ultimaPagina));
  const inicio = (paginaActual - 1) * filasPorPagina;
  const filas = eventos.slice(inicio, inicio + filasPorPagina);

  return (
    <section aria-label="Registro de auditoría" className="rounded-[14px] border border-[#E4E3F1] bg-white p-4 text-[#12122B]">
      {total > 0 ? (
        <>
          <table aria-label="Eventos de auditoría" className="hidden w-full table-fixed text-left text-sm leading-5 md:table">
            <thead className="border-b border-[#E4E3F1] text-xs text-[#4A4A68]">
              <tr className="h-9">
                {columnas.map(({ nombre, ancho }) => (
                  <th key={nombre} scope="col" className={`${ancho} px-2.5 font-bold`}>
                    {nombre}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E3F1]">
              {filas.map((evento) => (
                <tr key={evento.id} className="h-[61px] [&>td]:px-2.5">
                  <td><time dateTime={evento.creado_en}>{formatearFechaAuditoria(evento.creado_en)}</time></td>
                  <td>{evento.actor_rol}</td>
                  <td>{evento.accion}</td>
                  <td>{evento.objeto}</td>
                  <td><BotonDetalle evento={evento} onVerDetalle={onVerDetalle} /></td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul aria-label="Eventos de auditoría" className="divide-y divide-[#E4E3F1] md:hidden">
            {filas.map((evento) => (
              <li key={evento.id} className="space-y-2 py-4 first:pt-0">
                <time dateTime={evento.creado_en} className="text-xs text-[#4A4A68]">
                  {formatearFechaAuditoria(evento.creado_en)}
                </time>
                <p className="font-semibold">{evento.accion}</p>
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                  <dt className="text-[#4A4A68]">Quién</dt><dd>{evento.actor_rol}</dd>
                  <dt className="text-[#4A4A68]">Objeto</dt><dd>{evento.objeto}</dd>
                </dl>
                <BotonDetalle evento={evento} onVerDetalle={onVerDetalle} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="py-12 text-center">
          <p className="font-semibold">No se encontraron eventos</p>
          <p className="mt-1 text-sm text-[#4A4A68]">Prueba con otra búsqueda o cambia los filtros.</p>
        </div>
      )}

      <footer className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-[13px] leading-5 text-[#4A4A68]">
          {total > 0
            ? `Mostrando ${formatoNumero.format(inicio + 1)}–${formatoNumero.format(inicio + filas.length)} de ${formatoNumero.format(total)}`
            : "0 eventos"}
        </p>
        <nav aria-label="Paginación de eventos" className="flex gap-2">
          <button
            type="button"
            className={`${estiloBoton} min-w-20`}
            disabled={paginaActual === 1}
            onClick={() => onPaginaChange(paginaActual - 1)}
          >
            Anterior
          </button>
          <button
            type="button"
            className={`${estiloBoton} min-w-[88px]`}
            disabled={paginaActual === ultimaPagina}
            onClick={() => onPaginaChange(paginaActual + 1)}
          >
            Siguiente
          </button>
        </nav>
      </footer>
    </section>
  );
}
