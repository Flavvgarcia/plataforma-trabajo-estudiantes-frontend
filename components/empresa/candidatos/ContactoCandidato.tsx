"use client";

import { CheckCircle2, Copy, Lock, Mail, Send } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/ui/Dialogo";
import { invitarCandidato, type PerfilCandidato } from "./candidatosService";

const tarjeta = "rounded-2xl border border-linea bg-white p-5";
const fecha = (iso: string) => new Date(iso).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });

/**
 * Postulación y contacto del candidato para la vacante abierta.
 * El correo y la invitación solo existen si el estudiante activó «Correo de contacto» en su privacidad.
 */
export function ContactoCandidato({ perfil, onInvitado }: { perfil: PerfilCandidato; onInvitado: (creadaEn: string) => void }) {
  const [abierto, setAbierto] = useState(false);
  const mensajeInicial = `Hola, ${perfil.nombre.split(/\s+/)[0]}. Vimos tu perfil en Talented y creemos que encajas con nuestra vacante «${perfil.vacante}». Nos encantaría que te postularas.`;
  const [mensaje, setMensaje] = useState(mensajeInicial);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  const postulado = perfil.postulacion?.estado === "enviada";
  const asunto = `Invitación para postularte: ${perfil.vacante}`;
  const mailto = perfil.correo ? `mailto:${perfil.correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(mensaje)}` : "";

  async function enviar() {
    setEnviando(true);
    setError(null);
    try {
      const r = await invitarCandidato(perfil.estudianteId, perfil.vacanteId, mensaje);
      onInvitado(r.creada_en);
      setAbierto(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo enviar la invitación.");
    } finally {
      setEnviando(false);
    }
  }

  async function copiar() {
    if (!perfil.correo) return;
    try {
      await navigator.clipboard.writeText(perfil.correo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Sin permiso de portapapeles: el correo sigue visible para copiarlo a mano.
    }
  }

  return (
    <section className={tarjeta} aria-labelledby="contacto-h">
      <h2 id="contacto-h" className="text-[16px] font-bold">Postulación y contacto</h2>

      <p className="mt-2 flex items-start gap-2 text-sm">
        {postulado ? (
          <>
            <CheckCircle2 size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-[#067647]" />
            <span>
              <strong>Se postuló</strong> el {fecha(perfil.postulacion!.creada_en)}.
            </span>
          </>
        ) : (
          <span className="text-pizarra">
            {perfil.postulacion?.estado === "retirada" ? "Retiró su postulación a esta vacante." : "Aún no se postula a esta vacante."}
          </span>
        )}
      </p>

      {perfil.aceptaContacto && perfil.correo ? (
        <>
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-fondo px-3 py-2">
            <Mail size={15} aria-hidden="true" className="shrink-0 text-marca" />
            <a href={`mailto:${perfil.correo}`} className="min-w-0 flex-1 truncate text-sm font-semibold text-marca hover:underline">
              {perfil.correo}
            </a>
            <button type="button" onClick={() => void copiar()} aria-label="Copiar correo" className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-pizarra hover:bg-white">
              {copiado ? <CheckCircle2 size={15} aria-hidden="true" className="text-[#067647]" /> : <Copy size={15} aria-hidden="true" />}
            </button>
          </div>
          <span role="status" className="sr-only">{copiado ? "Correo copiado" : ""}</span>

          {perfil.invitacion ? (
            <p className="mt-3 text-[13px] text-pizarra">
              Lo invitaste el {fecha(perfil.invitacion.creada_en)}
              {perfil.invitacion.vista_en ? " · ya la vio" : " · aún no la ve"}.
            </p>
          ) : !postulado ? (
            <button
              type="button"
              onClick={() => setAbierto(true)}
              className="mt-3 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-marca px-4 text-sm font-bold text-white hover:bg-marca-oscuro"
            >
              <Send size={15} aria-hidden="true" /> Invitar a postularse
            </button>
          ) : null}
        </>
      ) : (
        <p className="mt-3 flex items-start gap-2 text-[13px] text-pizarra">
          <Lock size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
          No comparte su correo ni acepta invitaciones de empresas.
        </p>
      )}

      <Modal
        abierto={abierto}
        onCerrar={() => !enviando && setAbierto(false)}
        titulo="Invitar a postularse"
        descripcion={`${perfil.nombre} verá la invitación en Talented, en la vacante «${perfil.vacante}».`}
        pie={
          <>
            <button type="button" onClick={() => setAbierto(false)} disabled={enviando} className="inline-flex min-h-[40px] cursor-pointer items-center rounded-xl border border-linea bg-white px-4 text-[14px] font-bold hover:bg-fondo disabled:opacity-60">
              Cancelar
            </button>
            <button type="button" onClick={() => void enviar()} disabled={enviando} className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-marca px-4 text-[14px] font-bold text-white hover:bg-marca-oscuro disabled:opacity-60">
              <Send size={15} aria-hidden="true" /> {enviando ? "Enviando…" : "Enviar invitación"}
            </button>
          </>
        }
      >
        <label htmlFor="mensaje-invitacion" className="text-[13px] font-bold">Mensaje (opcional)</label>
        <textarea
          id="mensaje-invitacion"
          value={mensaje}
          maxLength={1000}
          rows={5}
          onChange={(e) => setMensaje(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-linea px-3 py-2 text-sm outline-none focus-visible:border-marca focus-visible:ring-2 focus-visible:ring-marca/20"
        />
        <p className="mt-1 text-right text-[11.5px] text-pizarra">{mensaje.length}/1000</p>
        <p className="mt-2 text-[12.5px] text-pizarra">
          Talented no manda correos. Si también quieres escribirle, usa{" "}
          <a href={mailto} className="font-semibold text-marca underline">tu correo</a> con este mismo mensaje.
        </p>
        {error ? <p role="alert" className="mt-2 text-[13px] font-semibold text-[#B42318]">{error}</p> : null}
      </Modal>
    </section>
  );
}
