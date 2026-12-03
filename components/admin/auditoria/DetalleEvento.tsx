import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { EventoAuditoria } from "./mockAuditoria";

interface DetalleEventoProps {
  evento: EventoAuditoria;
  onClose: () => void;
}

const formatoCreadoEn = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
  hour12: false,
});

const roles = {
  admin: "Administración",
  empresa: "Empresa",
  sistema: "Sistema",
};

const entidades: Record<string, string> = {
  resena: "Reseña",
  cv: "Currículum",
  vacante: "Vacante",
  reporte: "Reporte",
  usuario: "Usuario",
  curso: "Curso",
};

export function DetalleEvento({ evento, onClose }: DetalleEventoProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const trigger = document.activeElement;
    dialog.showModal();

    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="audit-detail-title"
      aria-describedby="audit-detail-date"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[min(35rem,calc(100%-2rem))] overflow-hidden rounded-[20px] border border-[#E4E3F1] bg-white p-0 text-[#12122B] shadow-2xl backdrop:bg-[#12122B]/40"
    >
      <div className="flex max-h-[calc(90dvh-2px)] flex-col">
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E4E3F1] px-5 py-5 sm:px-7 sm:py-6">
          <div className="min-w-0">
            <p className="mb-1 text-[13px] leading-5 text-[#4A4A68]">Detalle del evento</p>
            <h2 id="audit-detail-title" className="text-[22px] leading-7 font-bold [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
              {evento.accion}
            </h2>
            <p id="audit-detail-date" className="mt-2 text-[13px] leading-5 text-[#4A4A68]">
              <time dateTime={evento.creado_en}>{formatoCreadoEn.format(new Date(evento.creado_en))} UTC</time>
            </p>
          </div>
          <button
            type="button"
            aria-label="Cerrar detalle"
            onClick={onClose}
            className="-mt-1 -mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-[#4A4A68] transition-colors hover:bg-[#F7F6FC] hover:text-[#3730A3] focus-visible:outline-2 focus-visible:outline-[#3730A3]"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>
        <div
          role="region"
          aria-label="Datos del evento"
          tabIndex={0}
          className="min-h-0 space-y-5 overflow-y-auto px-5 py-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#3730A3] sm:px-7 sm:py-6"
        >
          <dl className="grid gap-5 border-b border-[#E4E3F1] pb-5 text-sm sm:grid-cols-2 sm:gap-6">
            <div>
              <dt className="text-[13px] leading-5 text-[#4A4A68]">Realizado por</dt>
              <dd className="mt-1">
                <span className="block font-semibold wrap-anywhere">{evento.actor_nombre}</span>
                <span className="mt-0.5 block text-[13px] text-[#4A4A68]">{roles[evento.actor_rol]}</span>
              </dd>
            </div>
            <div>
              <dt className="text-[13px] leading-5 text-[#4A4A68]">Recurso</dt>
              <dd className="mt-1">
                <span className="block font-semibold wrap-anywhere">{evento.entidad_nombre}</span>
                <span className="mt-0.5 block text-[13px] text-[#4A4A68]">{entidades[evento.entidad] ?? evento.entidad}</span>
              </dd>
            </div>
          </dl>
          <section aria-labelledby="audit-detail-reason">
            <h3 id="audit-detail-reason" className="text-[13px] leading-5 text-[#4A4A68]">Motivo</h3>
            <p className="mt-1 text-sm leading-6">{evento.motivo}</p>
          </section>
          <section aria-labelledby="audit-detail-description">
            <h3 id="audit-detail-description" className="text-[13px] leading-5 text-[#4A4A68]">Detalle</h3>
            <p className="mt-1 text-sm leading-6">{evento.detalle.descripcion}</p>
          </section>
        </div>
      </div>
    </dialog>
  );
}
