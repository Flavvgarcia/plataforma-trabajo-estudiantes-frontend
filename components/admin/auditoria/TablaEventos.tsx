import type { EventoAuditoria, PaginaAuditoria } from "./auditoriaService";
import { etiquetaAuditoria, etiquetaObjeto, formatearFechaAuditoria, formatoNumero } from "./formatoAuditoria";

interface TablaEventosProps {
  datos: PaginaAuditoria;
  onPaginaChange: (pagina: number) => void;
  onVerDetalle: (evento: EventoAuditoria) => void;
}

const columnas = [
  { nombre: "Fecha y hora (UTC)", ancho: "w-[19%]" },
  { nombre: "Quién", ancho: "w-[23%]" },
  { nombre: "Acción", ancho: "w-[23%]" },
  { nombre: "Recurso", ancho: "w-[20%]" },
  { nombre: "Detalle", ancho: "w-[15%]" },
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
      aria-label={`Ver detalle de ${etiquetaObjeto(evento)}, evento ${evento.id}`}
      aria-haspopup="dialog"
      onClick={() => onVerDetalle(evento)}
      className={`${estiloBoton} min-w-24`}
    >
      Ver detalle
    </button>
  );
}

function RecursoEvento({ evento }: { evento: EventoAuditoria }) {
  return (
    <>
      <span className="block wrap-anywhere">{etiquetaObjeto(evento)}</span>
      {evento.entidad_id && (
        <span title={evento.entidad_id} className="block font-mono text-xs text-[#4A4A68]">
          {evento.entidad_id.slice(0, 8)}…
        </span>
      )}
    </>
  );
}

export function TablaEventos({ datos, onPaginaChange, onVerDetalle }: TablaEventosProps) {
  const { total, pagina, por_pagina: porPagina, eventos } = datos;
  const inicio = (pagina - 1) * porPagina;

  return (
    <section aria-label="Registro de auditoría" className="rounded-[14px] border border-[#E4E3F1] bg-white p-4 text-[#12122B]">
      {eventos.length > 0 ? (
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
              {eventos.map((evento) => (
                <tr key={evento.id} className="h-[61px] [&>td]:px-2.5">
                  <td><time dateTime={evento.creado_en}>{formatearFechaAuditoria(evento.creado_en)}</time></td>
                  <td className="wrap-anywhere">{evento.actor}</td>
                  <td className="wrap-anywhere">{etiquetaAuditoria(evento.accion)}</td>
                  <td><RecursoEvento evento={evento} /></td>
                  <td><BotonDetalle evento={evento} onVerDetalle={onVerDetalle} /></td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul aria-label="Eventos de auditoría" className="divide-y divide-[#E4E3F1] md:hidden">
            {eventos.map((evento) => (
              <li key={evento.id} className="space-y-2 py-4 first:pt-0">
                <time dateTime={evento.creado_en} className="text-xs text-[#4A4A68]">
                  {formatearFechaAuditoria(evento.creado_en)} UTC
                </time>
                <p className="font-semibold wrap-anywhere">{etiquetaAuditoria(evento.accion)}</p>
                <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
                  <dt className="text-[#4A4A68]">Quién</dt><dd className="wrap-anywhere">{evento.actor}</dd>
                  <dt className="text-[#4A4A68]">Recurso</dt><dd><RecursoEvento evento={evento} /></dd>
                </dl>
                <BotonDetalle evento={evento} onVerDetalle={onVerDetalle} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="py-12 text-center">
          <p className="font-semibold">No se encontraron eventos</p>
          <p className="mt-1 text-sm text-[#4A4A68]">
            {pagina > 1 ? "Puedes volver a la página anterior." : "Prueba con otra búsqueda o cambia los filtros."}
          </p>
        </div>
      )}

      <footer className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-[13px] leading-5 text-[#4A4A68]">
          {eventos.length > 0
            ? `Mostrando ${formatoNumero.format(inicio + 1)}–${formatoNumero.format(inicio + eventos.length)} de ${formatoNumero.format(total)}`
            : `${formatoNumero.format(total)} eventos`}
        </p>
        <nav aria-label="Paginación de eventos" className="flex gap-2">
          <button
            type="button"
            className={`${estiloBoton} min-w-20`}
            disabled={pagina === 1}
            onClick={() => onPaginaChange(pagina - 1)}
          >
            Anterior
          </button>
          <button
            type="button"
            className={`${estiloBoton} min-w-[88px]`}
            disabled={pagina * porPagina >= total}
            onClick={() => onPaginaChange(pagina + 1)}
          >
            Siguiente
          </button>
        </nav>
      </footer>
    </section>
  );
}
