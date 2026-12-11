"use client";

import { Award, Briefcase, ChevronRight, Eye, EyeOff, GraduationCap, Languages, Pencil, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { SeccionPerfil } from "./EncabezadoPerfil";
import type { StudentProfile, VisibilidadSettings } from "./types";
import { botonPrimario, botonSecundario, estiloCampo, Modal } from "./ui";

const MAX_RESUMEN = 2000;

interface ResumenProps {
  perfil: StudentProfile;
  disabled: boolean;
  onGuardarResumen: (texto: string | null) => Promise<boolean>;
  onIr: (s: SeccionPerfil) => void;
}

export function SeccionResumen({ perfil, disabled, onGuardarResumen, onIr }: ResumenProps) {
  const [editando, setEditando] = useState(false);
  const [completo, setCompleto] = useState(false);
  const texto = perfil.resumen?.trim() ?? "";
  const largo = texto.length > 280;

  const tarjetas: { s: SeccionPerfil; titulo: string; n: number; icono: typeof Briefcase }[] = [
    { s: "experiencia", titulo: "Experiencia", n: perfil.experiencias.length, icono: Briefcase },
    { s: "estudios", titulo: "Estudios", n: perfil.estudios.length, icono: GraduationCap },
    { s: "habilidades", titulo: "Habilidades", n: perfil.habilidades.length, icono: Sparkles },
    { s: "habilidades", titulo: "Idiomas", n: perfil.idiomas.length, icono: Languages },
  ];

  return (
    <div className="space-y-5">
      <section aria-labelledby="sobre-mi" className="rounded-3xl border border-linea bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id="sobre-mi" className="text-[16px]! font-bold">Sobre mí</h2>
          {texto ? (
            <button type="button" disabled={disabled} onClick={() => setEditando(true)} className="inline-flex items-center gap-1.5 text-[13px] font-bold text-marca hover:underline disabled:opacity-50 cursor-pointer">
              <Pencil size={14} aria-hidden="true" /> Editar
            </button>
          ) : null}
        </div>
        {texto ? (
          <>
            <p className={`mt-2 whitespace-pre-line text-[14.5px] leading-relaxed text-tinta ${largo && !completo ? "line-clamp-4" : ""}`}>{texto}</p>
            {largo ? (
              <button type="button" onClick={() => setCompleto((v) => !v)} className="mt-1 text-[13px] font-bold text-marca hover:underline cursor-pointer">
                {completo ? "Ver menos" : "Ver más"}
              </button>
            ) : null}
          </>
        ) : (
          <div className="mt-2">
            <p className="text-[14px] text-pizarra">Cuéntale a las empresas quién eres en unas líneas: qué te gusta hacer, en qué proyectos has estado y qué buscas.</p>
            <button type="button" disabled={disabled} onClick={() => setEditando(true)} className={`${botonPrimario} mt-3`}>Escribir sobre mí</button>
          </div>
        )}
      </section>

      <section aria-label="Tu perfil en números" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tarjetas.map((t) => (
          <button key={t.titulo} type="button" onClick={() => onIr(t.s)} className="group flex flex-col items-start rounded-2xl border border-linea bg-white p-4 text-left hover:border-marca/40 cursor-pointer">
            <t.icono size={18} aria-hidden="true" className="text-marca" />
            <span className="mt-3 text-[26px] font-bold leading-none" style={{ fontFamily: "var(--font-display), sans-serif" }}>{t.n}</span>
            <span className="mt-1 flex items-center gap-1 text-[13px] text-pizarra group-hover:text-marca">
              {t.titulo} <ChevronRight size={14} aria-hidden="true" />
            </span>
          </button>
        ))}
      </section>

      <section aria-labelledby="insignias-titulo" className="rounded-3xl border border-linea bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id="insignias-titulo" className="text-[16px]! font-bold">
            Insignias <span className="font-normal text-pizarra">({perfil.insignias.length})</span>
          </h2>
          <Link href="/mis-insignias" className="text-[13px] font-bold text-marca hover:underline">Ver todas</Link>
        </div>
        {perfil.insignias.length === 0 ? (
          <p className="mt-2 text-[14px] text-pizarra">
            Aprueba un curso de <Link href="/mis-cursos" className="font-bold text-marca hover:underline">Mis cursos</Link> para ganar tu primera insignia.
          </p>
        ) : (
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {perfil.insignias.slice(0, 4).map((i) => (
              <li key={i.id} className="flex items-center gap-3 rounded-2xl bg-fondo p-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-marca text-white">
                  <Award size={18} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-bold">{i.curso_titulo || i.habilidad_nombre || "Insignia"}</span>
                  <span className="text-[12.5px] text-pizarra">
                    {[i.habilidad_nombre, typeof i.resultado === "number" ? `${i.resultado} %` : null].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {editando ? <EditarResumen inicial={texto} onCerrar={() => setEditando(false)} onGuardar={onGuardarResumen} /> : null}
    </div>
  );
}

function EditarResumen({ inicial, onCerrar, onGuardar }: { inicial: string; onCerrar: () => void; onGuardar: (t: string | null) => Promise<boolean> }) {
  const [texto, setTexto] = useState(inicial);
  const [guardando, setGuardando] = useState(false);
  return (
    <Modal
      abierto
      titulo="Sobre mí"
      descripcion="Proyectos, intereses y lo que buscas. Las empresas lo leen primero."
      onCerrar={onCerrar}
      pie={
        <>
          <button type="button" onClick={onCerrar} className={botonSecundario}>Cancelar</button>
          <button
            type="button"
            disabled={guardando || texto === inicial}
            onClick={async () => {
              setGuardando(true);
              const ok = await onGuardar(texto.trim() || null);
              setGuardando(false);
              if (ok) onCerrar();
            }}
            className={botonPrimario}
          >
            {guardando ? "Guardando…" : "Guardar"}
          </button>
        </>
      }
    >
      <label htmlFor="resumen" className="sr-only">Sobre mí</label>
      <textarea id="resumen" autoFocus rows={8} maxLength={MAX_RESUMEN} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ej. Estudiante de sistemas enfocada en diseño UI/UX. Participé en el Hackatón Morelia 2025…" className={`${estiloCampo} resize-y leading-relaxed`} />
      <p className="mt-1 text-right text-[12px] text-pizarra">{texto.length} / {MAX_RESUMEN}</p>
    </Modal>
  );
}

/* ---------- Privacidad ---------- */

export type SeccionVisible = "resumen" | "estudios" | "experiencias" | "habilidades" | "idiomas" | "insignias" | "contacto";

const PRIVACIDAD: { clave: Exclude<SeccionVisible, "contacto">; titulo: string; detalle: string }[] = [
  { clave: "resumen", titulo: "Sobre mí", detalle: "Tu texto de presentación." },
  { clave: "estudios", titulo: "Estudios y datos académicos", detalle: "Carrera, institución, semestre y estudios." },
  { clave: "experiencias", titulo: "Experiencia", detalle: "Empleos, residencias, prácticas y proyectos." },
  { clave: "habilidades", titulo: "Habilidades", detalle: "Las habilidades y su nivel." },
  { clave: "idiomas", titulo: "Idiomas", detalle: "Idiomas y nivel MCER." },
  { clave: "insignias", titulo: "Insignias", detalle: "Solo las que marcaste como públicas." },
];

export function SeccionPrivacidad({ visibilidad, disabled, guardando, onCambiar }: { visibilidad: VisibilidadSettings; disabled: boolean; guardando: boolean; onCambiar: (s: SeccionVisible) => void }) {
  const visible = (s: SeccionVisible) => (s === "estudios" ? visibilidad.estudios && visibilidad.datos_academicos : visibilidad[s]);
  const publicas = PRIVACIDAD.filter((p) => visible(p.clave)).length;
  const bloqueado = disabled || guardando;
  return (
    <section aria-labelledby="privacidad-titulo">
      <div className="mb-3">
        <h2 id="privacidad-titulo" className="text-[16px]! font-bold">¿Qué ven las empresas?</h2>
        <p className="text-[13px] text-pizarra">
          Muestras {publicas} de {PRIVACIDAD.length} secciones cuando apareces como candidato.
          {guardando ? " Guardando…" : ""}
        </p>
      </div>
      <ul className="divide-y divide-linea rounded-3xl border border-linea bg-white">
        {PRIVACIDAD.map((p) => (
          <FilaInterruptor key={p.clave} titulo={p.titulo} detalle={p.detalle} on={visible(p.clave)} disabled={bloqueado} onClick={() => onCambiar(p.clave)} />
        ))}
      </ul>
      <h3 className="mb-2 mt-5 text-[14px]! font-bold">Contacto</h3>
      <ul className="rounded-3xl border border-linea bg-white">
        <FilaInterruptor
          titulo="Correo de contacto"
          detalle="Las empresas donde eres candidato ven tu correo y pueden invitarte a postularte a sus vacantes."
          on={visibilidad.contacto}
          textos={["Compartido", "Privado"]}
          disabled={bloqueado}
          onClick={() => onCambiar("contacto")}
        />
      </ul>
    </section>
  );
}

function FilaInterruptor({ titulo, detalle, on, disabled, onClick, textos = ["Visible", "Oculto"] }: { titulo: string; detalle: string; on: boolean; disabled: boolean; onClick: () => void; textos?: [string, string] }) {
  return (
    <li>
      <button type="button" role="switch" aria-checked={on} disabled={disabled} onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-fondo disabled:opacity-60 first:rounded-t-3xl last:rounded-b-3xl cursor-pointer lg:px-5">
        {on ? <Eye size={18} aria-hidden="true" className="shrink-0 text-marca" /> : <EyeOff size={18} aria-hidden="true" className="shrink-0 text-pizarra" />}
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-bold">{titulo}</span>
          <span className="block text-[12.5px] text-pizarra">{detalle}</span>
        </span>
        <span className={`text-[12px] font-bold ${on ? "text-marca" : "text-pizarra"}`}>{on ? textos[0] : textos[1]}</span>
        <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-marca" : "bg-[#CFCDE3]"}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
        </span>
      </button>
    </li>
  );
}
