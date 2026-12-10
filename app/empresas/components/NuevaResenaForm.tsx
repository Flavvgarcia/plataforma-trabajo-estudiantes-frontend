"use client";

import { Check, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import StarPicker from "./StarPicker";
import Stars from "./Stars";
import { CATEGORIAS, COMENTARIO_MAX, crearResena, editarResena, mensajeError } from "../data/empresasService";
import type { EmpresaVista, NuevaResena, ResenaVista } from "../data/types";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]";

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
      <div className="rounded-2xl border border-[#E4E3F1] bg-white p-8 text-center" role="status">
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-[#EEEDFC] text-[#3730A3]">
          <Check size={28} strokeWidth={2.5} aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
          ¡Reseña publicada!
        </h2>
        <p className="mt-2 text-[15px] text-[#4A4A68]">
          Gracias por compartir tu experiencia sobre {empresa.nombre}.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href={`/empresas/${empresa.id}`}
            className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-[#3730A3] px-5 text-sm font-bold text-white transition-colors hover:bg-[#2E2888] ${focusRing}`}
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
      className="flex flex-col gap-6 rounded-2xl border border-[#E4E3F1] bg-white p-6 sm:p-8"
    >
      <div className="flex items-center justify-between gap-4 rounded-xl bg-[#EEEDFC] px-4 py-3">
        <div>
          <p className="text-sm font-bold text-[#12122B]">{empresa.nombre}</p>
          {lugar && <p className="text-[13px] text-[#4A4A68]">{lugar}</p>}
        </div>
        <span className="text-xs font-bold tracking-wide text-[#3730A3] uppercase">Empresa</span>
      </div>

      <fieldset className="flex flex-col gap-2" disabled={enviando}>
        <legend className="mb-2 text-sm font-bold text-[#12122B]">Califica del 1 al 5</legend>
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
        <span className="text-[15px] font-bold text-[#12122B]">Calificación general</span>
        {completas ? (
          <span className="flex items-center gap-2">
            <Stars rating={general} size={18} />
            <span className="text-[15px] font-bold text-[#12122B]">{general.toFixed(1)}</span>
          </span>
        ) : (
          <span className="text-[13px] text-[#4A4A68]">Se calcula al calificar las cuatro categorías</span>
        )}
      </div>

      <hr className="border-[#E4E3F1]" />

      <div className="flex flex-col gap-2">
        <label htmlFor="comentario" className="text-sm font-bold text-[#12122B]">
          Comentario <span className="font-normal text-[#4A4A68]">(opcional)</span>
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
          className="resize-none rounded-xl border border-[#8C8AA8] bg-white px-4 py-3 text-[15px] text-[#12122B] outline-none transition-colors placeholder:text-[#4A4A68]/70 focus:border-[#3730A3] focus:ring-2 focus:ring-[#EEEDFC]"
        />
        <p className="text-right text-[13px] text-[#4A4A68]">
          {comentario.length}/{COMENTARIO_MAX}
        </p>
        <p className="text-[13px] text-[#4A4A68]">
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
        className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#3730A3] text-base font-bold text-white transition-colors hover:bg-[#2E2888] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
      >
        <Send size={18} aria-hidden="true" />
        {enviando ? "Guardando…" : editando ? "Guardar cambios" : "Publicar reseña"}
      </button>
      {onCancelar && (
        <button
          type="button"
          onClick={onCancelar}
          className={`inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[#3730A3] text-sm font-bold text-[#3730A3] hover:bg-[#EEEDFC] ${focusRing}`}
        >
          Cancelar
        </button>
      )}
    </form>
  );
}
