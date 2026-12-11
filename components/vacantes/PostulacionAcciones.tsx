'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Mail } from 'lucide-react';
import { Confirmar } from '@/components/ui/Dialogo';
import {
  fechaCorta,
  marcarInvitacionVista,
  postularme,
  retirarPostulacion,
  verPostulacion,
  type InvitacionVacante,
  type Postulacion,
} from '@/components/postulaciones/servicio';

interface Props {
  vacanteId: string;
  enlace: string;
  vigente: boolean;
  /** Nombre de la bolsa externa, o null si la vacante se publicó directo en Talented. */
  fuenteExterna: string | null;
}

/**
 * Botón «Postularme» de la vacante. Abre la oferta (en otra pestaña) y a la vez registra la postulación
 * en Talented, para que la empresa vea que te postulaste y tú la encuentres en «Mis postulaciones».
 */
export function PostulacionAcciones({ vacanteId, enlace, vigente, fuenteExterna }: Props) {
  const [postulacion, setPostulacion] = useState<Postulacion | null>(null);
  const [invitacion, setInvitacion] = useState<InvitacionVacante | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [retirando, setRetirando] = useState(false);

  useEffect(() => {
    let activo = true;
    verPostulacion(vacanteId)
      .then((r) => {
        if (!activo) return;
        setPostulacion(r.postulacion);
        setInvitacion(r.invitacion);
        if (r.invitacion && !r.invitacion.vista_en) marcarInvitacionVista(r.invitacion.id);
      })
      .catch(() => undefined)
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [vacanteId]);

  const enviada = postulacion?.estado === 'enviada';

  const alPostular = () => {
    setError(null);
    if (enviada) return; // ya registrada: solo se abre la oferta otra vez
    postularme(vacanteId)
      .then(setPostulacion)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'No se pudo registrar tu postulación.'));
  };

  const retirar = async () => {
    setRetirando(true);
    try {
      setPostulacion(await retirarPostulacion(vacanteId));
      setConfirmar(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo retirar tu postulación.');
      setConfirmar(false);
    } finally {
      setRetirando(false);
    }
  };

  return (
    <>
      {invitacion ? (
        <div className="mt-5 rounded-2xl border border-marca/30 bg-tinte p-4">
          <p className="inline-flex items-center gap-2 text-[14px] font-bold text-marca">
            <Mail size={16} aria-hidden="true" /> {invitacion.empresa} te invitó a postularte
          </p>
          {invitacion.mensaje ? <p className="mt-1.5 whitespace-pre-line text-[13.5px] text-tinta">{invitacion.mensaje}</p> : null}
          <p className="mt-1.5 text-[12px] text-pizarra">Recibida el {fechaCorta(invitacion.creada_en)}</p>
        </div>
      ) : null}

      <div className="mt-5 border-t border-linea pt-4">
        {enviada ? (
          <p className="mb-3 inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-tinta">
            <CheckCircle2 size={17} aria-hidden="true" className="text-[#067647]" />
            <span>
              <strong>Te postulaste</strong> el {fechaCorta(postulacion.actualizada_en)}. La empresa ya lo ve en su lista de candidatos.
            </span>
            <button type="button" onClick={() => setConfirmar(true)} className="cursor-pointer font-semibold text-pizarra underline underline-offset-2 hover:text-tinta">
              Retirar postulación
            </button>
          </p>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {vigente ? (
            <a
              href={enlace}
              target="_blank"
              rel="noopener noreferrer"
              onClick={alPostular}
              aria-disabled={cargando}
              className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca ${enviada ? 'border border-marca text-marca hover:bg-tinte' : 'bg-marca text-white hover:bg-marca-oscuro'} ${cargando ? 'pointer-events-none opacity-60' : ''}`}
            >
              {enviada ? 'Abrir la oferta' : fuenteExterna ? `Postularme en ${fuenteExterna}` : 'Postularme'}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : (
            <p className="text-[13px] font-semibold text-pizarra">Esta vacante ya no recibe postulaciones.</p>
          )}
          {vigente && !enviada ? (
            <p className="text-[12px] text-pizarra sm:ml-1">
              {fuenteExterna ? `Se abre la oferta original en ${fuenteExterna} y guardamos tu postulación.` : 'Se abre la solicitud y guardamos tu postulación.'}
            </p>
          ) : null}
        </div>
        {error ? <p role="alert" className="mt-2 text-[13px] font-semibold text-[#B42318]">{error}</p> : null}
      </div>

      <Confirmar
        abierto={confirmar}
          titulo="¿Retirar tu postulación?"
          mensaje="La empresa dejará de verte como postulado. Si también enviaste tu solicitud en la oferta, retírala allá."
          accion="Retirar"
          accionOcupado="Retirando…"
          ocupado={retirando}
          onConfirmar={() => void retirar()}
          onCerrar={() => setConfirmar(false)}
        />
    </>
  );
}
