"use client";

import { CheckCircle2, Pencil } from "lucide-react";
import { useState } from "react";
import type { CambiosPerfilPayload, StudentProfile } from "./types";
import { botonPrimario, botonSecundario, estiloCampo, estiloEtiqueta, fuenteTitulo, Modal } from "./ui";

export type SeccionPerfil = "resumen" | "experiencia" | "estudios" | "habilidades" | "privacidad";

interface Props {
  perfil: StudentProfile;
  tieneCv: boolean;
  disabled: boolean;
  onGuardarAcademicos: (cambios: CambiosPerfilPayload) => Promise<boolean>;
  onIr: (seccion: SeccionPerfil) => void;
}

function iniciales(nombre: string | null, correo: string | null) {
  const base = (nombre || correo || "?").trim();
  const partes = base.split(/\s+/).filter(Boolean);
  return ((partes[0]?.[0] ?? "") + (partes[1]?.[0] ?? "")).toUpperCase() || "?";
}

/** Qué tan completo está el perfil, con lo que falta y a dónde ir para completarlo. */
export function completitud(perfil: StudentProfile, tieneCv: boolean) {
  const pasos: { listo: boolean; texto: string; seccion: SeccionPerfil | "cv" | "academicos" }[] = [
    { listo: tieneCv, texto: "Sube tu CV", seccion: "cv" },
    { listo: Boolean(perfil.carrera && perfil.institucion), texto: "Carrera e institución", seccion: "academicos" },
    { listo: Boolean(perfil.resumen?.trim()), texto: "Escribe sobre ti", seccion: "resumen" },
    { listo: perfil.experiencias.length > 0, texto: "Agrega experiencia o proyectos", seccion: "experiencia" },
    { listo: perfil.habilidades.length >= 3, texto: "Agrega al menos 3 habilidades", seccion: "habilidades" },
    { listo: perfil.idiomas.length > 0, texto: "Agrega un idioma", seccion: "habilidades" },
  ];
  const hechos = pasos.filter((p) => p.listo).length;
  return { porcentaje: Math.round((hechos / pasos.length) * 100), faltan: pasos.filter((p) => !p.listo) };
}

export function EncabezadoPerfil({ perfil, tieneCv, disabled, onGuardarAcademicos, onIr }: Props) {
  const [editando, setEditando] = useState(false);
  const { porcentaje, faltan } = completitud(perfil, tieneCv);

  const detalle = [
    perfil.carrera,
    perfil.es_egresado ? "Egresado" : perfil.semestre ? `${perfil.semestre}.º semestre` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section aria-labelledby="perfil-nombre" className="rounded-3xl border border-linea bg-white p-5 lg:p-6">
      <div className="flex items-start gap-4">
        <div
          aria-hidden="true"
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-marca text-[20px] font-bold text-white lg:h-16 lg:w-16 lg:text-[22px]"
          style={fuenteTitulo}
        >
          {iniciales(perfil.nombre, perfil.correo)}
        </div>
        <div className="min-w-0 flex-1">
          <h1 id="perfil-nombre" className="truncate text-[20px]! font-bold leading-tight lg:text-[24px]!" style={fuenteTitulo}>
            {perfil.nombre || "Tu perfil"}
          </h1>
          <p className="mt-0.5 truncate text-[14px] text-tinta">
            {detalle || <span className="text-pizarra">Agrega tu carrera y semestre</span>}
          </p>
          <p className="truncate text-[13px] text-pizarra">
            {[perfil.institucion, perfil.correo].filter(Boolean).join(" · ")}
          </p>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={() => setEditando(true)}
          className="hidden shrink-0 sm:inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl border border-linea text-[13px] font-bold text-tinta hover:bg-fondo disabled:opacity-50 cursor-pointer"
        >
          <Pencil size={14} aria-hidden="true" />
          Datos académicos
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => setEditando(true)}
          aria-label="Editar datos académicos"
          className="sm:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-linea text-tinta hover:bg-fondo disabled:opacity-50 cursor-pointer"
        >
          <Pencil size={16} aria-hidden="true" />
        </button>
      </div>

      {porcentaje === 100 ? (
        <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF3] px-3 py-1 text-[12.5px] font-bold text-[#05603A]">
          <CheckCircle2 size={14} aria-hidden="true" /> Perfil completo
        </p>
      ) : (
      <div className="mt-5">
        <div className="flex items-center justify-between gap-3 text-[13px]">
          <span className="font-bold text-tinta">Perfil completo al {porcentaje} %</span>
          <span className="text-pizarra">{`${faltan.length} pendiente${faltan.length === 1 ? "" : "s"}`}</span>
        </div>
        <div
          role="progressbar"
          aria-label="Perfil completado"
          aria-valuenow={porcentaje}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-2 h-2 overflow-hidden rounded-full bg-tinte"
        >
          <div className="h-full rounded-full bg-marca transition-all duration-500" style={{ width: `${porcentaje}%` }} />
        </div>
        {faltan.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {faltan.slice(0, 3).map((p) => (
              <li key={p.texto}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    if (p.seccion === "academicos") setEditando(true);
                    else if (p.seccion === "cv") document.getElementById("cv-panel")?.scrollIntoView({ behavior: "smooth" });
                    else onIr(p.seccion);
                  }}
                  className="rounded-full border border-dashed border-marca/50 px-3 py-1 text-[12px] font-bold text-marca hover:bg-tinte disabled:opacity-50 cursor-pointer"
                >
                  + {p.texto}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      )}

      {editando ? (
        <EditarAcademicos perfil={perfil} onCerrar={() => setEditando(false)} onGuardar={onGuardarAcademicos} />
      ) : null}
    </section>
  );
}

function EditarAcademicos({
  perfil,
  onCerrar,
  onGuardar,
}: {
  perfil: StudentProfile;
  onCerrar: () => void;
  onGuardar: (cambios: CambiosPerfilPayload) => Promise<boolean>;
}) {
  const [institucion, setInstitucion] = useState(perfil.institucion ?? "");
  const [carrera, setCarrera] = useState(perfil.carrera ?? "");
  const [semestre, setSemestre] = useState(perfil.semestre ? String(perfil.semestre) : "");
  const [egresado, setEgresado] = useState(perfil.es_egresado);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (institucion.trim().length < 2) return setError("La institución debe tener al menos 2 caracteres.");
    if (carrera.trim().length < 2) return setError("La carrera debe tener al menos 2 caracteres.");
    let sem: number | null = null;
    if (semestre.trim() && !egresado) {
      sem = Number(semestre);
      if (!Number.isInteger(sem) || sem < 1 || sem > 20) return setError("El semestre va de 1 a 20.");
    }
    setError(null);
    setGuardando(true);
    const ok = await onGuardar({ institucion: institucion.trim(), carrera: carrera.trim(), semestre: sem, es_egresado: egresado });
    setGuardando(false);
    if (ok) onCerrar();
  };

  return (
    <Modal abierto titulo="Datos académicos" descripcion="Lo que estudias ahora o lo último que terminaste." onCerrar={onCerrar}>
      <form onSubmit={enviar} className="space-y-3.5">
        <div>
          <label htmlFor="acad-inst" className={estiloEtiqueta}>Institución</label>
          <input id="acad-inst" autoFocus value={institucion} onChange={(e) => setInstitucion(e.target.value)} placeholder="Ej. Instituto Tecnológico de Morelia" className={estiloCampo} />
        </div>
        <div>
          <label htmlFor="acad-carrera" className={estiloEtiqueta}>Carrera</label>
          <input id="acad-carrera" value={carrera} onChange={(e) => setCarrera(e.target.value)} placeholder="Ej. Ingeniería en Sistemas Computacionales" className={estiloCampo} />
        </div>
        <div className="grid grid-cols-[1fr_auto] items-end gap-3">
          <div>
            <label htmlFor="acad-sem" className={estiloEtiqueta}>Semestre</label>
            <input id="acad-sem" type="number" min={1} max={20} disabled={egresado} value={egresado ? "" : semestre} onChange={(e) => setSemestre(e.target.value)} placeholder="Ej. 7" className={estiloCampo} />
          </div>
          <label className="inline-flex min-h-[44px] items-center gap-2 text-[14px] cursor-pointer">
            <input type="checkbox" checked={egresado} onChange={(e) => setEgresado(e.target.checked)} className="h-4 w-4 accent-marca" />
            Ya egresé
          </label>
        </div>
        {error ? <p role="alert" className="text-[13px] font-medium text-[#B42318]">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onCerrar} className={botonSecundario}>Cancelar</button>
          <button type="submit" disabled={guardando} className={botonPrimario}>{guardando ? "Guardando…" : "Guardar"}</button>
        </div>
      </form>
    </Modal>
  );
}
