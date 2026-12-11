'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Modal } from '@/components/ui/Dialogo';
import type { GapItem } from './data/types';

interface Props {
  abierto: boolean;
  gaps: GapItem[];
  onCerrar: () => void;
  /** Recibe las brechas que cambiaron y si quedan como incorrectas o se reabren. */
  onGuardar: (cambios: { id: string; incorrecta: boolean }[]) => Promise<void>;
}

/**
 * Marca brechas que no aplican (por ejemplo, el estudiante sí tiene la habilidad).
 * Solo cambia el estado de la brecha: no se envían archivos ni enlaces.
 */
export function MarcarBrechasModal({ abierto, gaps, onCerrar, onGuardar }: Props) {
  return abierto ? <Contenido gaps={gaps} onCerrar={onCerrar} onGuardar={onGuardar} /> : null;
}

function Contenido({ gaps, onCerrar, onGuardar }: Omit<Props, 'abierto'>) {
  const [marcadas, setMarcadas] = useState<Set<string>>(
    () => new Set(gaps.filter((g) => g.estado === 'disputado').map((g) => g.id))
  );
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cambios = gaps
    .filter((g) => marcadas.has(g.id) !== (g.estado === 'disputado'))
    .map((g) => ({ id: g.id, incorrecta: marcadas.has(g.id) }));

  const alternar = (id: string) =>
    setMarcadas((prev) => {
      const siguiente = new Set(prev);
      if (siguiente.has(id)) siguiente.delete(id);
      else siguiente.add(id);
      return siguiente;
    });

  return (
    <Modal
      abierto
      titulo="Brechas que no aplican"
      descripcion="Marca las habilidades que la vacante pide y que en realidad sí tienes."
      onCerrar={onCerrar}
      pie={
        <>
          <button
            type="button"
            onClick={onCerrar}
            className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-linea bg-white px-4 text-[14px] font-bold text-tinta hover:bg-fondo"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={guardando || cambios.length === 0}
            onClick={async () => {
              setGuardando(true);
              setError(null);
              try {
                await onGuardar(cambios);
              } catch (e) {
                setError(e instanceof Error ? e.message : 'No se pudo guardar.');
                setGuardando(false);
              }
            }}
            className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-marca px-4 text-[14px] font-bold text-white hover:bg-marca-oscuro disabled:opacity-60"
          >
            {guardando ? 'Guardando…' : 'Guardar'}
          </button>
        </>
      }
    >
      <fieldset>
        <legend className="sr-only">Brechas de esta vacante</legend>
        <ul className="grid gap-2">
          {gaps.map((g) => {
            const marcada = marcadas.has(g.id);
            return (
              <li key={g.id}>
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                    marcada ? 'border-marca bg-tinte' : 'border-linea hover:bg-fondo'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={marcada}
                    onChange={() => alternar(g.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-marca"
                  />
                  <span className="min-w-0">
                    <span className="block text-[14px] font-bold text-tinta">
                      {g.nombre}
                      {g.obligatoria ? <span className="ml-1.5 text-[12px] font-semibold text-[#B54708]">Obligatoria</span> : null}
                    </span>
                    {g.motivo_vacante ? <span className="block text-[12.5px] text-pizarra">{g.motivo_vacante}</span> : null}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <p className="mt-4 rounded-xl bg-fondo p-3 text-[13px] leading-relaxed text-pizarra">
        Marcarla solo la quita de «Lo que te falta». Para que también suba tu coincidencia con esta y otras vacantes,
        agrega la habilidad en{' '}
        <Link href="/mi-perfil" className="font-bold text-marca underline">
          tu perfil
        </Link>
        .
      </p>
      {error ? (
        <p role="alert" className="mt-3 text-[13px] font-semibold text-[#B42318]">
          {error}
        </p>
      ) : null}
    </Modal>
  );
}
