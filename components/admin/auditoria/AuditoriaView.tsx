"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { DetalleEvento } from "./DetalleEvento";
import { TablaEventos } from "./TablaEventos";
import {
  categoriasAuditoria,
  filtrarEventosAuditoria,
  resumenAuditoria,
  type CategoriaAuditoria,
  type EventoAuditoria,
} from "./mockAuditoria";

const indicadores = [
  { etiqueta: "Eventos hoy", valor: resumenAuditoria.eventosHoy },
  { etiqueta: "Acciones de administración", valor: resumenAuditoria.accionesAdministracion },
  { etiqueta: "Eventos sensibles", valor: resumenAuditoria.eventosSensibles, sensible: true },
];

const categorias = ["Todas", ...categoriasAuditoria] as const;
const foco = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]";
const boton = "cursor-pointer rounded-xl border-2 border-[#3730A3] font-bold transition-colors";

function exportarCsv(eventos: EventoAuditoria[]) {
  const filas = [
    [
      "Fecha y hora (UTC)",
      "Rol del actor",
      "Acción",
      "Objeto",
      "Categoría",
      "Detalle",
      "ID del evento",
      "ID del actor",
      "Nombre del actor",
      "Tipo de entidad",
      "ID de la entidad",
      "Nombre de la entidad",
      "Motivo",
    ],
    ...eventos.map((evento) => [
      evento.creado_en,
      evento.actor_rol,
      evento.accion,
      evento.objeto,
      evento.categoria,
      JSON.stringify(evento.detalle),
      evento.id,
      evento.actor_id,
      evento.actor_nombre,
      evento.entidad,
      evento.entidad_id,
      evento.entidad_nombre,
      evento.motivo,
    ]),
  ];
  const csv = filas.map((fila) =>
    fila.map((valor) => `"${valor.replaceAll('"', '""')}"`).join(","),
  ).join("\r\n");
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
  const [categoria, setCategoria] = useState<"Todas" | CategoriaAuditoria>("Todas");
  const [pagina, setPagina] = useState(1);
  const [eventoActivo, setEventoActivo] = useState<EventoAuditoria | null>(null);
  const eventos = useMemo(
    () => filtrarEventosAuditoria(dias, categoria, busqueda),
    [dias, categoria, busqueda],
  );

  return (
    <main className="min-w-0 flex-1 px-4 pt-5 pb-10 sm:px-7 sm:pt-6">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div>
          <h1 className="text-[32px] leading-[38px] font-bold [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            Auditoría
          </h1>
          <p className="text-[13px] leading-[17px] text-[#4A4A68]">Quién hizo qué y cuándo</p>
        </div>
        <button
          type="button"
          onClick={() => exportarCsv(eventos)}
          disabled={eventos.length === 0}
          className={`${boton} ${foco} h-9 bg-white px-3 text-[13px] text-[#3730A3] enabled:hover:bg-[#EEEDFC] disabled:cursor-default disabled:opacity-50`}
        >
          Exportar CSV
        </button>
      </header>

      <dl className="mb-4 grid grid-cols-3 gap-2 sm:gap-3">
        {indicadores.map(({ etiqueta, valor, sensible }) => (
          <div
            key={etiqueta}
            className="flex min-w-0 flex-col justify-between gap-1 rounded-[14px] border border-[#E4E3F1] bg-white p-2.5 sm:p-4"
          >
            <dt className="text-xs leading-[18px] wrap-break-word text-[#4A4A68] sm:text-[13px] sm:leading-5">
              {etiqueta}
            </dt>
            <dd className={`text-[30px] leading-9 font-bold tracking-[-0.02em] [font-family:var(--font-talented-grotesk),Arial,sans-serif] ${sensible ? "text-[#B45309]" : "text-[#3730A3]"}`}>
              {valor}
            </dd>
          </div>
        ))}
      </dl>

      <section aria-label="Filtros de auditoría" className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative">
          <select
            aria-label="Periodo"
            value={dias}
            onChange={(event) => {
              setDias(Number(event.target.value));
              setPagina(1);
            }}
            className={`${boton} ${foco} h-10 min-w-[149px] appearance-none bg-white pr-5 pl-4 text-[15px] text-[#3730A3] [field-sizing:content] hover:bg-[#EEEDFC]`}
          >
            <option value={1}>Hoy</option>
            <option value={7}>Últimos 7 días</option>
            <option value={30}>Últimos 30 días</option>
          </select>
          <ChevronDown aria-hidden="true" size={12} strokeWidth={3} className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[#3730A3]" />
        </div>
        <input
          type="search"
          aria-label="Buscar por usuario u objeto"
          placeholder="Buscar por usuario u objeto"
          value={busqueda}
          onChange={(event) => {
            setBusqueda(event.target.value);
            setPagina(1);
          }}
          className={`${foco} h-12 w-full min-w-0 rounded-full border border-[#6B6988] bg-white px-[13px] text-[15px] placeholder:text-[#686785] sm:w-[300px]`}
        />
        <div role="group" aria-label="Categoría" className="flex flex-wrap gap-2">
          {categorias.map((opcion) => (
            <button
              key={opcion}
              type="button"
              aria-pressed={categoria === opcion}
              onClick={() => {
                setCategoria(opcion);
                setPagina(1);
              }}
              className={`${boton} ${foco} h-10 px-4 text-[15px] ${categoria === opcion ? "bg-[#3730A3] text-white" : "bg-white text-[#3730A3] hover:bg-[#EEEDFC]"}`}
            >
              {opcion}
            </button>
          ))}
        </div>
      </section>

      <TablaEventos
        eventos={eventos}
        pagina={pagina}
        onPaginaChange={setPagina}
        onVerDetalle={setEventoActivo}
      />
      {eventoActivo && <DetalleEvento evento={eventoActivo} onClose={() => setEventoActivo(null)} />}
    </main>
  );
}
