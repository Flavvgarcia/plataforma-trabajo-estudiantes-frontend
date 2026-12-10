"use client";

import { Briefcase, ChevronDown, FolderKanban, GraduationCap, HeartHandshake, Pencil, Plus, Trash2, Wrench } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  type EstudioItem,
  type EstudioNivel,
  type EstudioPayload,
  type ExperienciaItem,
  type ExperienciaPayload,
  type ExperienciaTipo,
  NIVEL_ESTUDIO_LABELS,
  TIPO_EXPERIENCIA_LABELS,
} from "./types";
import {
  BotonIcono,
  botonPrimario,
  botonSecundario,
  Confirmar,
  estiloCampo,
  estiloEtiqueta,
  EtiquetaCv,
  Modal,
  porReciente,
  rangoFechas,
  Vacio,
} from "./ui";

const VISIBLES = 4;

/* ---------- Contenedor de lista con "mostrar más" ---------- */

function Lista<T extends { id: string }>({
  items,
  render,
  nombre,
}: {
  items: T[];
  render: (item: T) => ReactNode;
  nombre: string;
}) {
  const [todo, setTodo] = useState(false);
  const mostrados = todo ? items : items.slice(0, VISIBLES);
  const ocultos = items.length - mostrados.length;
  return (
    <div className="rounded-3xl border border-linea bg-white">
      <ul className="divide-y divide-linea">
        {mostrados.map((item) => (
          <li key={item.id} className="px-4 py-4 lg:px-5">
            {render(item)}
          </li>
        ))}
      </ul>
      {items.length > VISIBLES ? (
        <button
          type="button"
          onClick={() => setTodo((v) => !v)}
          aria-expanded={todo}
          className="flex w-full items-center justify-center gap-1.5 border-t border-linea py-3 text-[13px] font-bold text-marca hover:bg-fondo rounded-b-3xl cursor-pointer"
        >
          {todo ? "Mostrar menos" : `Mostrar ${ocultos} ${nombre} más`}
          <ChevronDown size={16} aria-hidden="true" className={todo ? "rotate-180" : ""} />
        </button>
      ) : null}
    </div>
  );
}

function Descripcion({ texto }: { texto: string }) {
  const [abierto, setAbierto] = useState(false);
  const largo = texto.length > 160;
  return (
    <div className="mt-1.5">
      <p className={`whitespace-pre-line text-[13.5px] leading-relaxed text-pizarra ${!abierto && largo ? "line-clamp-2" : ""}`}>{texto}</p>
      {largo ? (
        <button type="button" onClick={() => setAbierto((v) => !v)} className="mt-0.5 text-[12.5px] font-bold text-marca hover:underline cursor-pointer">
          {abierto ? "Ver menos" : "Ver más"}
        </button>
      ) : null}
    </div>
  );
}

function EncabezadoSeccion({ titulo, total, onAgregar, disabled, agregar }: { titulo: string; total: number; onAgregar: () => void; disabled: boolean; agregar: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-[16px]! font-bold">
        {titulo} <span className="font-normal text-pizarra">({total})</span>
      </h2>
      <button type="button" disabled={disabled} onClick={onAgregar} className={`${botonSecundario} min-h-[36px] px-3 text-[13px]`}>
        <Plus size={15} aria-hidden="true" />
        {agregar}
      </button>
    </div>
  );
}

/* ---------- Experiencia ---------- */

const ICONO_TIPO: Record<ExperienciaTipo, typeof Briefcase> = {
  empleo: Briefcase,
  residencia: Wrench,
  practicas: GraduationCap,
  proyecto: FolderKanban,
  voluntariado: HeartHandshake,
};

const EXP_VACIA: ExperienciaPayload = { organizacion: "", puesto: null, tipo: "proyecto", descripcion: null, fecha_inicio: null, fecha_fin: null };

interface ExperienciaProps {
  items: ExperienciaItem[];
  disabled: boolean;
  onCrear: (p: ExperienciaPayload) => Promise<boolean>;
  onEditar: (id: string, p: ExperienciaPayload) => Promise<boolean>;
  onBorrar: (id: string) => Promise<boolean>;
}

export function SeccionExperiencia({ items, disabled, onCrear, onEditar, onBorrar }: ExperienciaProps) {
  const [form, setForm] = useState<{ id: string | null; datos: ExperienciaPayload } | null>(null);
  const [aBorrar, setABorrar] = useState<ExperienciaItem | null>(null);
  const [borrando, setBorrando] = useState(false);
  const ordenados = porReciente(items);

  return (
    <section aria-label="Experiencia">
      <EncabezadoSeccion titulo="Experiencia y proyectos" total={items.length} disabled={disabled} agregar="Agregar" onAgregar={() => setForm({ id: null, datos: EXP_VACIA })} />
      {items.length === 0 ? (
        <Vacio
          titulo="Todavía no hay experiencia"
          texto="Empleos, residencias, prácticas, proyectos escolares o voluntariado: todo cuenta para las empresas."
          accion={<button type="button" disabled={disabled} className={botonPrimario} onClick={() => setForm({ id: null, datos: EXP_VACIA })}>Agregar experiencia</button>}
        />
      ) : (
        <Lista
          items={ordenados}
          nombre="experiencias"
          render={(exp) => {
            const Icono = ICONO_TIPO[exp.tipo] ?? Briefcase;
            const rango = rangoFechas(exp.fecha_inicio, exp.fecha_fin);
            return (
              <div className="flex gap-3">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tinte text-marca">
                  <Icono size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-bold leading-snug">{exp.puesto || exp.organizacion}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-tinta">
                        {exp.puesto ? <span>{exp.organizacion}</span> : null}
                        {exp.puesto ? <span aria-hidden="true" className="text-linea">•</span> : null}
                        <span className="text-pizarra">{TIPO_EXPERIENCIA_LABELS[exp.tipo] ?? exp.tipo}</span>
                        {exp.origen === "extraido_cv" ? <EtiquetaCv /> : null}
                      </p>
                      {rango ? <p className="mt-0.5 text-[12.5px] text-pizarra">{rango}</p> : null}
                    </div>
                    <div className="-mr-2 -mt-1 flex shrink-0">
                      <BotonIcono etiqueta={`Editar ${exp.puesto || exp.organizacion}`} disabled={disabled} onClick={() => setForm({ id: exp.id, datos: { organizacion: exp.organizacion, puesto: exp.puesto, tipo: exp.tipo, descripcion: exp.descripcion, fecha_inicio: exp.fecha_inicio, fecha_fin: exp.fecha_fin } })}>
                        <Pencil size={16} aria-hidden="true" />
                      </BotonIcono>
                      <BotonIcono etiqueta={`Eliminar ${exp.puesto || exp.organizacion}`} peligro disabled={disabled} onClick={() => setABorrar(exp)}>
                        <Trash2 size={16} aria-hidden="true" />
                      </BotonIcono>
                    </div>
                  </div>
                  {exp.descripcion ? <Descripcion texto={exp.descripcion} /> : null}
                </div>
              </div>
            );
          }}
        />
      )}

      {form ? (
        <FormExperiencia
          inicial={form.datos}
          editando={Boolean(form.id)}
          onCerrar={() => setForm(null)}
          onGuardar={async (datos) => {
            const ok = form.id ? await onEditar(form.id, datos) : await onCrear(datos);
            if (ok) setForm(null);
            return ok;
          }}
        />
      ) : null}

      <Confirmar
        abierto={Boolean(aBorrar)}
        titulo="¿Eliminar esta experiencia?"
        mensaje={`Se quitará «${aBorrar?.puesto || aBorrar?.organizacion || ""}» de tu perfil.`}
        ocupado={borrando}
        onCerrar={() => setABorrar(null)}
        onConfirmar={async () => {
          if (!aBorrar) return;
          setBorrando(true);
          const ok = await onBorrar(aBorrar.id);
          setBorrando(false);
          if (ok) setABorrar(null);
        }}
      />
    </section>
  );
}

function FormExperiencia({ inicial, editando, onCerrar, onGuardar }: { inicial: ExperienciaPayload; editando: boolean; onCerrar: () => void; onGuardar: (p: ExperienciaPayload) => Promise<boolean> }) {
  const [d, setD] = useState(inicial);
  const [actual, setActual] = useState(Boolean(inicial.fecha_inicio && !inicial.fecha_fin && editando));
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const org = d.organizacion.trim();
    if (org.length < 2) return setError("Escribe la empresa, escuela o proyecto (mínimo 2 caracteres).");
    const fin = actual ? null : d.fecha_fin || null;
    if (d.fecha_inicio && fin && fin < d.fecha_inicio) return setError("La fecha de fin no puede ser antes del inicio.");
    setError(null);
    setGuardando(true);
    await onGuardar({ organizacion: org, puesto: d.puesto?.trim() || null, tipo: d.tipo, descripcion: d.descripcion?.trim() || null, fecha_inicio: d.fecha_inicio || null, fecha_fin: fin });
    setGuardando(false);
  };

  return (
    <Modal abierto titulo={editando ? "Editar experiencia" : "Nueva experiencia"} onCerrar={onCerrar}>
      <form onSubmit={enviar} className="space-y-3.5">
        <fieldset>
          <legend className={estiloEtiqueta}>Tipo</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(TIPO_EXPERIENCIA_LABELS) as ExperienciaTipo[]).map((t) => (
              <label key={t} className={`cursor-pointer rounded-full border px-3 py-1.5 text-[13px] font-bold transition-colors ${d.tipo === t ? "border-marca bg-marca text-white" : "border-linea text-tinta hover:bg-fondo"}`}>
                <input type="radio" name="exp-tipo" value={t} checked={d.tipo === t} onChange={() => setD({ ...d, tipo: t })} className="sr-only" />
                {TIPO_EXPERIENCIA_LABELS[t]}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="exp-puesto" className={estiloEtiqueta}>Puesto o rol</label>
          <input id="exp-puesto" autoFocus value={d.puesto ?? ""} onChange={(e) => setD({ ...d, puesto: e.target.value })} placeholder="Ej. Diseñadora UI/UX" className={estiloCampo} />
        </div>
        <div>
          <label htmlFor="exp-org" className={estiloEtiqueta}>Empresa, escuela o proyecto *</label>
          <input id="exp-org" value={d.organizacion} onChange={(e) => setD({ ...d, organizacion: e.target.value })} placeholder="Ej. Liberty Walk MX" className={estiloCampo} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="exp-ini" className={estiloEtiqueta}>Inicio</label>
            <input id="exp-ini" type="date" value={d.fecha_inicio ?? ""} onChange={(e) => setD({ ...d, fecha_inicio: e.target.value || null })} className={estiloCampo} />
          </div>
          <div>
            <label htmlFor="exp-fin" className={estiloEtiqueta}>Fin</label>
            <input id="exp-fin" type="date" disabled={actual} value={actual ? "" : d.fecha_fin ?? ""} onChange={(e) => setD({ ...d, fecha_fin: e.target.value || null })} className={estiloCampo} />
          </div>
        </div>
        <label className="inline-flex items-center gap-2 text-[14px] cursor-pointer">
          <input type="checkbox" checked={actual} onChange={(e) => setActual(e.target.checked)} className="h-4 w-4 accent-marca" />
          Sigo aquí actualmente
        </label>
        <div>
          <label htmlFor="exp-desc" className={estiloEtiqueta}>¿Qué hiciste? <span className="font-normal">(opcional)</span></label>
          <textarea id="exp-desc" rows={4} maxLength={2000} value={d.descripcion ?? ""} onChange={(e) => setD({ ...d, descripcion: e.target.value })} placeholder="Actividades, herramientas y logros." className={`${estiloCampo} resize-y`} />
        </div>
        {error ? <p role="alert" className="text-[13px] font-medium text-[#B42318]">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onCerrar} className={botonSecundario}>Cancelar</button>
          <button type="submit" disabled={guardando} className={botonPrimario}>{guardando ? "Guardando…" : "Guardar"}</button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Estudios ---------- */

const EST_VACIO: EstudioPayload = { institucion: "", titulo: null, nivel: "licenciatura", fecha_inicio: null, fecha_fin: null, en_curso: false };

interface EstudiosProps {
  items: EstudioItem[];
  disabled: boolean;
  onCrear: (p: EstudioPayload) => Promise<boolean>;
  onEditar: (id: string, p: EstudioPayload) => Promise<boolean>;
  onBorrar: (id: string) => Promise<boolean>;
}

export function SeccionEstudios({ items, disabled, onCrear, onEditar, onBorrar }: EstudiosProps) {
  const [form, setForm] = useState<{ id: string | null; datos: EstudioPayload } | null>(null);
  const [aBorrar, setABorrar] = useState<EstudioItem | null>(null);
  const [borrando, setBorrando] = useState(false);
  const ordenados = porReciente(items);

  return (
    <section aria-label="Estudios">
      <EncabezadoSeccion titulo="Estudios y cursos" total={items.length} disabled={disabled} agregar="Agregar" onAgregar={() => setForm({ id: null, datos: EST_VACIO })} />
      {items.length === 0 ? (
        <Vacio
          titulo="Sin estudios registrados"
          texto="Agrega tu carrera, bachillerato o cursos y certificaciones que hayas terminado."
          accion={<button type="button" disabled={disabled} className={botonPrimario} onClick={() => setForm({ id: null, datos: EST_VACIO })}>Agregar estudio</button>}
        />
      ) : (
        <Lista
          items={ordenados}
          nombre="estudios"
          render={(e) => {
            const rango = rangoFechas(e.fecha_inicio, e.fecha_fin, e.en_curso);
            const nivel = e.nivel ? NIVEL_ESTUDIO_LABELS[e.nivel] ?? e.nivel : null;
            return (
              <div className="flex gap-3">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tinte text-marca">
                  <GraduationCap size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-bold leading-snug">{e.titulo || nivel || e.institucion}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px]">
                    <span>{e.institucion}</span>
                    {nivel && e.titulo ? <><span aria-hidden="true" className="text-linea">•</span><span className="text-pizarra">{nivel}</span></> : null}
                    {e.origen === "extraido_cv" ? <EtiquetaCv /> : null}
                  </p>
                  {rango ? <p className="mt-0.5 text-[12.5px] text-pizarra">{rango.replace(/ · .*$/, "")}</p> : null}
                </div>
                <div className="-mr-2 -mt-1 flex shrink-0">
                  <BotonIcono etiqueta={`Editar ${e.titulo || e.institucion}`} disabled={disabled} onClick={() => setForm({ id: e.id, datos: { institucion: e.institucion, titulo: e.titulo, nivel: e.nivel, fecha_inicio: e.fecha_inicio, fecha_fin: e.fecha_fin, en_curso: e.en_curso } })}>
                    <Pencil size={16} aria-hidden="true" />
                  </BotonIcono>
                  <BotonIcono etiqueta={`Eliminar ${e.titulo || e.institucion}`} peligro disabled={disabled} onClick={() => setABorrar(e)}>
                    <Trash2 size={16} aria-hidden="true" />
                  </BotonIcono>
                </div>
              </div>
            );
          }}
        />
      )}

      {form ? (
        <FormEstudio
          inicial={form.datos}
          editando={Boolean(form.id)}
          onCerrar={() => setForm(null)}
          onGuardar={async (datos) => {
            const ok = form.id ? await onEditar(form.id, datos) : await onCrear(datos);
            if (ok) setForm(null);
          }}
        />
      ) : null}

      <Confirmar
        abierto={Boolean(aBorrar)}
        titulo="¿Eliminar este estudio?"
        mensaje={`Se quitará «${aBorrar?.titulo || aBorrar?.institucion || ""}» de tu perfil.`}
        ocupado={borrando}
        onCerrar={() => setABorrar(null)}
        onConfirmar={async () => {
          if (!aBorrar) return;
          setBorrando(true);
          const ok = await onBorrar(aBorrar.id);
          setBorrando(false);
          if (ok) setABorrar(null);
        }}
      />
    </section>
  );
}

function FormEstudio({ inicial, editando, onCerrar, onGuardar }: { inicial: EstudioPayload; editando: boolean; onCerrar: () => void; onGuardar: (p: EstudioPayload) => Promise<void> }) {
  const [d, setD] = useState(inicial);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const inst = d.institucion.trim();
    if (inst.length < 2) return setError("Escribe la institución (mínimo 2 caracteres).");
    const fin = d.en_curso ? null : d.fecha_fin || null;
    if (d.fecha_inicio && fin && fin < d.fecha_inicio) return setError("La fecha de fin no puede ser antes del inicio.");
    setError(null);
    setGuardando(true);
    await onGuardar({ institucion: inst, titulo: d.titulo?.trim() || null, nivel: d.nivel ?? null, fecha_inicio: d.fecha_inicio || null, fecha_fin: fin, en_curso: d.en_curso });
    setGuardando(false);
  };

  return (
    <Modal abierto titulo={editando ? "Editar estudio" : "Nuevo estudio"} onCerrar={onCerrar}>
      <form onSubmit={enviar} className="space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_170px]">
          <div>
            <label htmlFor="est-titulo" className={estiloEtiqueta}>Carrera, título o curso</label>
            <input id="est-titulo" autoFocus value={d.titulo ?? ""} onChange={(e) => setD({ ...d, titulo: e.target.value })} placeholder="Ej. Ingeniería en Sistemas" className={estiloCampo} />
          </div>
          <div>
            <label htmlFor="est-nivel" className={estiloEtiqueta}>Nivel</label>
            <select id="est-nivel" value={d.nivel ?? ""} onChange={(e) => setD({ ...d, nivel: (e.target.value || null) as EstudioNivel | null })} className={estiloCampo}>
              <option value="">Sin especificar</option>
              {Object.entries(NIVEL_ESTUDIO_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="est-inst" className={estiloEtiqueta}>Institución o plataforma *</label>
          <input id="est-inst" value={d.institucion} onChange={(e) => setD({ ...d, institucion: e.target.value })} placeholder="Ej. Instituto Tecnológico de Morelia" className={estiloCampo} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="est-ini" className={estiloEtiqueta}>Inicio</label>
            <input id="est-ini" type="date" value={d.fecha_inicio ?? ""} onChange={(e) => setD({ ...d, fecha_inicio: e.target.value || null })} className={estiloCampo} />
          </div>
          <div>
            <label htmlFor="est-fin" className={estiloEtiqueta}>Fin</label>
            <input id="est-fin" type="date" disabled={d.en_curso} value={d.en_curso ? "" : d.fecha_fin ?? ""} onChange={(e) => setD({ ...d, fecha_fin: e.target.value || null })} className={estiloCampo} />
          </div>
        </div>
        <label className="inline-flex items-center gap-2 text-[14px] cursor-pointer">
          <input type="checkbox" checked={d.en_curso} onChange={(e) => setD({ ...d, en_curso: e.target.checked, fecha_fin: e.target.checked ? null : d.fecha_fin })} className="h-4 w-4 accent-marca" />
          Lo estoy cursando
        </label>
        {error ? <p role="alert" className="text-[13px] font-medium text-[#B42318]">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onCerrar} className={botonSecundario}>Cancelar</button>
          <button type="submit" disabled={guardando} className={botonPrimario}>{guardando ? "Guardando…" : "Guardar"}</button>
        </div>
      </form>
    </Modal>
  );
}
