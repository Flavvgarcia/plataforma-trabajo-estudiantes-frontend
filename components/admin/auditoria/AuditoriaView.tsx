"use client";

import { FilasEsqueleto } from "@/components/ui/FilasEsqueleto";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { DetalleEvento } from "./DetalleEvento";
import { TablaEventos } from "./TablaEventos";
import {
  listarEventos,
  listarEventosParaExportar,
  maximoBusqueda,
  obtenerResumen,
  type EventoAuditoria,
  type PaginaAuditoria,
  type ResumenAuditoria,
} from "./auditoriaService";
import { crearCsvAuditoria, etiquetaEntidad, formatoNumero } from "./formatoAuditoria";

const indicadores = [
  { etiqueta: "Eventos hoy (UTC)", campo: "eventosHoy" },
  { etiqueta: "Tipos de acción registrados", campo: "tiposAccion" },
] as const;
const foco = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca";
const boton = "cursor-pointer rounded-xl border-2 border-marca font-bold transition-colors";
const selector = `${boton} ${foco} h-10 appearance-none bg-white pr-7 pl-4 text-[15px] text-marca hover:bg-tinte`;
const iconoSelector = "pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-marca";
const ordenEntidad = new Intl.Collator("es-MX");

type Resultado<T> = { datos: T; error?: never } | { error: string; datos?: never };

function mensajeError(error: unknown) {
  return error instanceof Error && !(error instanceof TypeError)
    ? error.message
    : "No se pudo completar la consulta de auditoría.";
}

function exportarCsv(eventos: EventoAuditoria[]) {
  const csv = crearCsvAuditoria(eventos);
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = "auditoria.csv";
  enlace.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AuditoriaView() {
  const [dias, setDias] = useState(7);
  const [busqueda, setBusqueda] = useState("");
  const [entidad, setEntidad] = useState("");
  const [pagina, setPagina] = useState(1);
  const [eventoActivo, setEventoActivo] = useState<EventoAuditoria | null>(null);
  const [intentoEventos, setIntentoEventos] = useState(0);
  const [intentoResumen, setIntentoResumen] = useState(0);
  const [consulta, setConsulta] = useState<{ clave: string } & Resultado<PaginaAuditoria>>();
  const [resumen, setResumen] = useState<{ intento: number } & Resultado<ResumenAuditoria>>();
  const [exportando, setExportando] = useState(false);
  const [errorExportacion, setErrorExportacion] = useState("");
  const exportacion = useRef<AbortController | null>(null);
  const termino = busqueda.trim();
  const clave = JSON.stringify([dias, entidad, termino, pagina, intentoEventos]);
  const resultado = consulta?.clave === clave ? consulta : undefined;
  const resumenActual = resumen?.intento === intentoResumen ? resumen : undefined;
  const entidades = resumenActual?.datos?.entidades
    .map((valor) => ({ valor, etiqueta: etiquetaEntidad(valor) }))
    .sort((a, b) => ordenEntidad.compare(a.etiqueta, b.etiqueta));

  useEffect(() => {
    const controlador = new AbortController();
    const temporizador = window.setTimeout(async () => {
      try {
        const datos = await listarEventos({ dias, busqueda: termino, entidad }, pagina, controlador.signal);
        if (!controlador.signal.aborted) setConsulta({ clave, datos });
      } catch (error) {
        if (!controlador.signal.aborted) setConsulta({ clave, error: mensajeError(error) });
      }
    }, termino ? 250 : 0);
    return () => {
      window.clearTimeout(temporizador);
      controlador.abort();
    };
  }, [clave, dias, entidad, termino, pagina]);

  useEffect(() => {
    const controlador = new AbortController();
    obtenerResumen(controlador.signal)
      .then((datos) => {
        if (!controlador.signal.aborted) setResumen({ intento: intentoResumen, datos });
      })
      .catch((error: unknown) => {
        if (!controlador.signal.aborted) setResumen({ intento: intentoResumen, error: mensajeError(error) });
      });
    return () => controlador.abort();
  }, [intentoResumen]);

  useEffect(() => () => exportacion.current?.abort(), []);

  function reintentar() {
    setIntentoEventos((intento) => intento + 1);
    if (resumenActual?.error) setIntentoResumen((intento) => intento + 1);
  }

  async function descargarCsv() {
    if (exportacion.current) return;
    const controlador = new AbortController();
    exportacion.current = controlador;
    setExportando(true);
    setErrorExportacion("");
    try {
      const eventos = await listarEventosParaExportar({ dias, busqueda: termino, entidad }, controlador.signal);
      if (!controlador.signal.aborted) exportarCsv(eventos);
    } catch (error) {
      if (!controlador.signal.aborted) setErrorExportacion(mensajeError(error));
    } finally {
      exportacion.current = null;
      if (!controlador.signal.aborted) setExportando(false);
    }
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl pb-10">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight sm:text-[28px]">
            Auditoría
          </h1>
          <p className="mt-1 text-[14px] text-pizarra">Quién hizo qué y cuándo.</p>
        </div>
        <button
          type="button"
          onClick={descargarCsv}
          disabled={exportando || !resultado?.datos?.total}
          className={`${boton} ${foco} h-9 bg-white px-3 text-[13px] text-marca enabled:hover:bg-tinte disabled:cursor-default disabled:opacity-50`}
        >
          {exportando ? "Exportando…" : "Exportar CSV"}
        </button>
      </header>
      {errorExportacion && <p role="alert" className="mb-4 text-sm text-[#9F1239]">{errorExportacion}</p>}

      <dl aria-label="Resumen de auditoría" aria-busy={!resumenActual} className="mb-4 grid grid-cols-2 gap-2 sm:gap-3">
        {indicadores.map(({ etiqueta, campo }) => (
          <div
            key={etiqueta}
            className="flex min-w-0 flex-col justify-between gap-1 rounded-[14px] border border-linea bg-white p-2.5 sm:p-4"
          >
            <dt className="text-xs leading-[18px] wrap-break-word text-pizarra sm:text-[13px] sm:leading-5">
              {etiqueta}
            </dt>
            <dd className="text-[30px] leading-9 font-bold tracking-[-0.02em] text-marca [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
              {resumenActual?.datos ? (
                formatoNumero.format(resumenActual.datos[campo])
              ) : resumenActual?.error ? (
                "—"
              ) : (
                <span aria-label="Cargando" className="esqueleto inline-block h-7 w-14 rounded-lg align-middle" />
              )}
            </dd>
          </div>
        ))}
      </dl>
      {resumenActual?.error && !resultado?.error && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
          <p role="alert" className="text-[#9F1239]">No se pudo cargar el resumen. {resumenActual.error}</p>
          <button
            type="button"
            className={`${foco} cursor-pointer font-bold text-marca underline`}
            onClick={() => setIntentoResumen((intento) => intento + 1)}
          >
            Reintentar resumen
          </button>
        </div>
      )}

      <section aria-label="Filtros de auditoría" className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative">
          <select
            aria-label="Periodo"
            value={dias}
            onChange={(event) => {
              setDias(Number(event.target.value));
              setPagina(1);
            }}
            className={selector}
          >
            <option value={1}>Hoy (UTC)</option>
            <option value={7}>Últimos 7 días</option>
            <option value={30}>Últimos 30 días</option>
          </select>
          <ChevronDown aria-hidden="true" size={12} strokeWidth={3} className={iconoSelector} />
        </div>
        <input
          type="search"
          aria-label="Buscar por correo o ID del recurso"
          placeholder="Correo o ID del recurso"
          value={busqueda}
          maxLength={maximoBusqueda}
          onChange={(event) => {
            setBusqueda(event.target.value);
            setPagina(1);
          }}
          className={`${foco} h-12 w-full min-w-0 rounded-full border border-[#6B6988] bg-white px-[13px] text-[15px] placeholder:text-[#686785] sm:w-[300px]`}
        />
        <div className="relative max-w-full">
          <select
            aria-label="Tipo de recurso"
            value={entidad}
            disabled={!entidades?.length}
            onChange={(event) => {
              setEntidad(event.target.value);
              setPagina(1);
            }}
            className={`${selector} max-w-full disabled:cursor-default disabled:opacity-50`}
          >
            <option value="">Todos los recursos</option>
            {entidades?.map(({ valor, etiqueta }) => <option key={valor} value={valor}>{etiqueta}</option>)}
          </select>
          <ChevronDown aria-hidden="true" size={12} strokeWidth={3} className={iconoSelector} />
        </div>
      </section>

      {resultado?.datos ? (
        <TablaEventos datos={resultado.datos} onPaginaChange={setPagina} onVerDetalle={setEventoActivo} />
      ) : (
        <section aria-label="Registro de auditoría" className="rounded-[14px] border border-linea bg-white p-8 text-center">
          {resultado?.error ? (
            <>
              <p role="alert" className="text-sm text-[#9F1239]">{resultado.error}</p>
              <button type="button" className={`${boton} ${foco} mt-3 px-3 py-2 text-sm text-marca`} onClick={reintentar}>
                Reintentar
              </button>
            </>
          ) : (
            <div aria-busy="true" className="-m-4 text-left">
              <span className="sr-only" role="status">Cargando eventos de auditoría…</span>
              <table aria-hidden="true" className="w-full">
                <tbody>
                  <FilasEsqueleto anchos={["w-24", "w-32", "w-28", "w-24", "w-20"]} filas={6} celda="px-2.5 py-3.5" />
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
      {eventoActivo && <DetalleEvento evento={eventoActivo} onClose={() => setEventoActivo(null)} />}
    </div>
  );
}
