"use client";

import { useId, useState, type FormEvent } from "react";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]";

type ResponderResenaFormProps = {
  onPublicar: (respuesta: string) => void;
  onCancelar: () => void;
};

export default function ResponderResenaForm({
  onPublicar,
  onCancelar,
}: ResponderResenaFormProps) {
  const [texto, setTexto] = useState("");
  const tituloId = useId();
  const textareaId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const respuesta = texto.trim();
    if (!respuesta) return;
    onPublicar(respuesta);
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby={tituloId}
      className="rounded-2xl border-2 border-[#3730A3] bg-white p-6"
    >
      <h3
        id={tituloId}
        className="text-lg font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]"
      >
        Responder a la reseña
      </h3>
      <p className="mt-2 text-[13px] text-[#4A4A68]">
        Tu respuesta será pública y se mostrará junto a la reseña.
      </p>

      <label htmlFor={textareaId} className="sr-only">
        Tu respuesta
      </label>
      <textarea
        id={textareaId}
        required
        rows={3}
        autoFocus
        value={texto}
        onChange={(event) => setTexto(event.target.value)}
        placeholder="Escribe tu respuesta"
        className="mt-4 w-full resize-none rounded-xl border border-[#8C8AA8] bg-white px-4 py-3 text-[15px] text-[#12122B] outline-none transition-colors placeholder:text-[#4A4A68]/70 focus:border-[#3730A3] focus:ring-2 focus:ring-[#EEEDFC]"
      />

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="submit"
          className={`inline-flex min-h-12 items-center justify-center rounded-xl bg-[#3730A3] px-6 text-base font-bold text-white transition-colors hover:bg-[#2E2888] ${focusRing}`}
        >
          Publicar respuesta
        </button>
        <button
          type="button"
          onClick={onCancelar}
          className={`inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-[#3730A3] px-6 text-base font-bold text-[#3730A3] transition-colors hover:bg-[#EEEDFC] ${focusRing}`}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
