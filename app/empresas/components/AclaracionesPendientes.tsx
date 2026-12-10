"use client";

import { MessageCircleQuestion } from "lucide-react";
import { useEffect, useState } from "react";
import { listarAclaraciones, mensajeError, responderAclaracion } from "../data/empresasService";
import type { Aclaracion } from "../data/types";

const MINIMO = 5;

/** Preguntas de moderación sobre reseñas propias, para responderlas desde el directorio. */
export default function AclaracionesPendientes() {
  const [aclaraciones, setAclaraciones] = useState<Aclaracion[]>([]);
  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    const control = new AbortController();
    listarAclaraciones(control.signal)
      .then(setAclaraciones)
      .catch(() => {
        // Solo los estudiantes tienen aclaraciones; si falla, la sección no se muestra.
      });
    return () => control.abort();
  }, []);

  const pendientes = aclaraciones.filter((a) => !a.respuesta);
  if (pendientes.length === 0 && !aviso) return null;

  async function responder(a: Aclaracion) {
    const texto = (respuestas[a.reporteId] ?? "").trim();
    if (texto.length < MINIMO) {
      setErrores((e) => ({ ...e, [a.reporteId]: `Escribe al menos ${MINIMO} caracteres.` }));
      return;
    }
    setEnviando(a.reporteId);
    try {
      await responderAclaracion(a.reporteId, texto);
      setAclaraciones((lista) => lista.map((x) => (x.reporteId === a.reporteId ? { ...x, respuesta: texto } : x)));
      setAviso("Respuesta enviada. Un moderador la revisará.");
    } catch (error) {
      setErrores((e) => ({ ...e, [a.reporteId]: mensajeError(error) }));
    } finally {
      setEnviando(null);
    }
  }

  return (
    <section aria-labelledby="aclaraciones-titulo" className="mt-6 rounded-2xl border border-[#F5C26B] bg-[#FFF8EB] p-5">
      <h2 id="aclaraciones-titulo" className="flex items-center gap-2 font-bold text-[#12122B]">
        <MessageCircleQuestion size={18} aria-hidden="true" className="text-[#B45309]" />
        Un moderador tiene preguntas sobre tus reseñas
      </h2>
      {aviso && (
        <p role="status" className="mt-2 text-sm text-[#15803D]">
          {aviso}
        </p>
      )}
      <ul className="mt-3 grid gap-4">
        {pendientes.map((a) => (
          <li key={a.reporteId} className="rounded-xl bg-white p-4 text-sm">
            <p className="font-semibold">{a.empresa}</p>
            {a.comentario && <p className="mt-1 text-[#4A4A68]">“{a.comentario}”</p>}
            <p className="mt-2">
              <strong>Pregunta:</strong> {a.pregunta}
            </p>
            <label htmlFor={`aclaracion-${a.reporteId}`} className="mt-2 block font-semibold">
              Tu respuesta
            </label>
            <textarea
              id={`aclaracion-${a.reporteId}`}
              rows={2}
              maxLength={2000}
              value={respuestas[a.reporteId] ?? ""}
              onChange={(e) => {
                setRespuestas((r) => ({ ...r, [a.reporteId]: e.target.value }));
                setErrores((x) => ({ ...x, [a.reporteId]: "" }));
              }}
              className="mt-1 w-full rounded-xl border border-[#C7C5DF] p-2.5"
            />
            {errores[a.reporteId] && (
              <p role="alert" className="mt-1 text-xs font-semibold text-[#B42318]">
                {errores[a.reporteId]}
              </p>
            )}
            <button
              type="button"
              disabled={enviando === a.reporteId}
              onClick={() => responder(a)}
              className="mt-2 rounded-xl bg-[#3730A3] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {enviando === a.reporteId ? "Enviando…" : "Enviar respuesta"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
