"use client";

import { Check, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import StarPicker from "./StarPicker";
import Stars from "./Stars";
import { CATEGORIAS, COMENTARIO_MAX, crearResena, editarResena, mensajeError } from "../data/empresasService";
import type { EmpresaVista, NuevaResena, ResenaVista } from "../data/types";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca";

type Calificaciones = Omit<NuevaResena, "comentario">;

const VACIAS: Calificaciones = { clima_laboral: 0, estabilidad: 0, crecimiento: 0, trato_proceso: 0 };

interface Props {
  empresa: EmpresaVista;
  /** Si se pasa, el formulario edita esa reseña propia. */
  editando?: ResenaVista;
  onGuardada?: () => void;
  onCancelar?: () => void;
}

export default function NuevaResenaForm({ empresa, editando, onGuardada, onCancelar }: Props) {
  const [ratings, setRatings] = useState<Calificaciones>(editando?.calificaciones ?? VACIAS);
  const [comentario, setComentario] = useState(editando?.comentario ?? "");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [enviado, setEnviado] = useState(false);

  const valores = Object.values(ratings);
  const completas = valores.every((v) => v >= 1);
  // La calificación general la calcula el backend como el promedio de las cuatro categorías.
  const general = completas ? valores.reduce((a, b) => a + b, 0) / valores.length : 0;
  const lugar = [empresa.sector, empresa.ubicacion].filter(Boolean).join(" · ");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!completas) {
      setError("Califica las cuatro categorías para publicar tu reseña.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      if (editando) {
        await editarResena(editando.id, { ...ratings, comentario });
        onGuardada?.();
        return;
      }
      await crearResena(empresa.id, { ...ratings, comentario });
      setEnviado(true);
    } catch (err) {
      setError(`No se pudo ${editando ? "guardar" : "publicar"} la reseña: ${mensajeError(err)}`);
    } finally {
      setEnviando(false);
    }
  }

  if (enviado) {
    return (
      <div className="rounded-2xl border border-linea bg-white p-8 text-center" role="status">
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-tinte text-marca">
          <Check size={28} strokeWidth={2.5} aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-[20px]! font-bold text-tinta">
          ¡Reseña publicada!
        </h2>
        <p className="mt-2 text-[15px] text-pizarra">
          Gracias por compartir tu experiencia sobre {empresa.nombre}.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href={`/empresas/${empresa.id}`}
            className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-marca px-5 text-sm font-bold text-white transition-colors hover:bg-marca-oscuro ${focusRing}`}
          >
            Volver a {empresa.nombre}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-2xl border border-linea bg-white p-5 sm:p-6"
    >
      {editando ? (
        <p className="text-[15px] font-bold text-tinta">Editar tu reseña</p>
      ) : (
        <div className="flex items-center justify-between gap-4 rounded-xl bg-tinte px-4 py-3">
          <div>
            <p className="text-sm font-bold text-tinta">{empresa.nombre}</p>
            {lugar && <p className="text-[13px] text-pizarra">{lugar}</p>}
          </div>
          <span className="text-xs font-bold tracking-wide text-marca uppercase">Empresa</span>
        </div>
      )}

      <fieldset className="flex flex-col gap-0.5" disabled={enviando}>
        <legend className="mb-2 text-sm font-bold text-tinta">Califica del 1 al 5</legend>
        {CATEGORIAS.map(({ clave, label }) => (
          <StarPicker
            key={clave}
            label={label}
            value={ratings[clave]}
            onChange={(value) => setRatings((prev) => ({ ...prev, [clave]: value }))}
          />
        ))}
      </fieldset>

      <div className="flex items-center justify-between gap-4" aria-live="polite">
        <span className="text-[14px] font-bold text-tinta">Calificación general</span>
        {completas ? (
          <span className="flex items-center gap-2">
            <Stars rating={general} size={18} />
            <span className="text-[15px] font-bold text-tinta">{general.toFixed(1)}</span>
          </span>
        ) : (
          <span className="text-[13px] text-pizarra">Se calcula al calificar las cuatro categorías</span>
        )}
      </div>

      <hr className="border-linea" />

      <div className="flex flex-col gap-2">
        <label htmlFor="comentario" className="text-sm font-bold text-tinta">
          Comentario <span className="font-normal text-pizarra">(opcional)</span>
        </label>
        <textarea
          id="comentario"
          name="comentario"
          rows={4}
          maxLength={COMENTARIO_MAX}
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          disabled={enviando}
          placeholder="Cuéntanos cómo fue tu experiencia..."
          className="resize-none rounded-xl border border-[#8C8AA8] bg-white px-4 py-3 text-[15px] text-tinta outline-none transition-colors placeholder:text-pizarra/70 focus:border-marca focus:ring-2 focus:ring-tinte"
        />
        <p className="text-right text-[13px] text-pizarra">
          {comentario.length}/{COMENTARIO_MAX}
        </p>
        <p className="text-[13px] text-pizarra">
          Tu reseña se publica sin tu nombre; solo se muestra tu carrera.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-[#FDECEC] px-4 py-2 text-[14px] text-[#B42318]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-marca text-[15px] font-bold text-white transition-colors hover:bg-marca-oscuro disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
      >
        <Send size={18} aria-hidden="true" />
        {enviando ? "Guardando…" : editando ? "Guardar cambios" : "Publicar reseña"}
      </button>
      {onCancelar && (
        <button
          type="button"
          onClick={onCancelar}
          className={`inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-marca text-sm font-bold text-marca hover:bg-tinte ${focusRing}`}
        >
          Cancelar
        </button>
      )}
    </form>
  );
}
