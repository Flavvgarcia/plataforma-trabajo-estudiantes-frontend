'use client';

import { Plus, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { apiJson } from '@/lib/api';
import {
  cambiarEstadoEmpresaVacante,
  guardarEmpresaVacante,
  obtenerDetalleEmpresaVacante,
  sugerirHabilidades,
} from './empresaVacantesService';
import {
  MODALIDAD_LABELS,
  TIPO_LABELS,
  type HabilidadVacante,
  type ModalidadVacante,
  type TipoVacante,
} from './modelo';

interface VacanteFormViewProps {
  mode: 'create' | 'edit';
  vacanteId?: string;
}

const MODALIDAD_OPTIONS: ModalidadVacante[] = ['remoto', 'hibrido', 'presencial'];
const TIPO_OPTIONS: TipoVacante[] = ['residencia', 'practicas', 'primer_empleo'];

function enDias(dias: number): string {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  return fecha.toISOString().slice(0, 10);
}

function enlaceValido(valor: string): boolean {
  return /^(https?:\/\/\S+|mailto:\S+@\S+)$/i.test(valor.trim());
}

export function VacanteFormView({ mode, vacanteId }: VacanteFormViewProps) {
  const router = useRouter();
  const baseId = useId();

  const [titulo, setTitulo] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [estadoMx, setEstadoMx] = useState('');
  const [fechaCierre, setFechaCierre] = useState(enDias(60));
  const [modalidad, setModalidad] = useState<ModalidadVacante>('hibrido');
  const [tipo, setTipo] = useState<TipoVacante>('residencia');
  const [descripcion, setDescripcion] = useState('');
  const [enlaceAplicar, setEnlaceAplicar] = useState('');
  const [carreras, setCarreras] = useState<string[]>([]);
  const [habilidades, setHabilidades] = useState<HabilidadVacante[]>([]);
  const [addingSkill, setAddingSkill] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [sugerencias, setSugerencias] = useState<Array<{ id: string; nombre: string }>>([]);
  const [newCarrera, setNewCarrera] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [guardando, setGuardando] = useState(false);
  // Al editar, el formulario no se muestra vacío mientras llegan los datos de la vacante.
  const [cargado, setCargado] = useState(mode !== 'edit');
  const [nombreEmpresa, setNombreEmpresa] = useState('Tu empresa');

  useEffect(() => {
    let active = true;
    apiJson<{ nombre?: string }>('/empresa/perfil')
      .then((perfil) => {
        if (active && perfil.nombre) setNombreEmpresa(perfil.nombre);
      })
      .catch(() => {
        // La vista previa funciona sin el nombre.
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (mode !== 'edit' || !vacanteId) return;
    let active = true;
    obtenerDetalleEmpresaVacante(vacanteId)
      .then((existing) => {
        if (!active) return;
        setCargado(true);
        if (!existing) {
          setNotFound(true);
          return;
        }
        setTitulo(existing.titulo);
        setCiudad(existing.ciudad);
        setEstadoMx(existing.estadoMx);
        setFechaCierre(existing.venceEn);
        setModalidad(existing.modalidad);
        setTipo(existing.tipo);
        setDescripcion(existing.descripcion);
        setEnlaceAplicar(existing.enlaceAplicar);
        setCarreras(existing.carreras);
        setHabilidades(existing.habilidades);
      })
      .catch((e: unknown) => {
        if (!active) return;
        setCargado(true);
        setError(e instanceof Error ? e.message : 'No se pudo cargar la vacante.');
      });
    return () => {
      active = false;
    };
  }, [mode, vacanteId]);

  // Sugerencias del catálogo mientras se escribe una habilidad.
  useEffect(() => {
    if (!addingSkill || newSkill.trim().length < 2) return;
    let active = true;
    const t = window.setTimeout(() => {
      sugerirHabilidades(newSkill)
        .then((lista) => {
          if (active) setSugerencias(lista);
        })
        .catch(() => {
          if (active) setSugerencias([]);
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(t);
    };
  }, [addingSkill, newSkill]);

  const agregarHabilidad = (h: { id: string; nombre: string }) => {
    if (!habilidades.some((x) => x.id === h.id)) {
      setHabilidades((prev) => [...prev, { id: h.id, nombre: h.nombre, obligatoria: true }]);
    }
    setNewSkill('');
    setSugerencias([]);
    setAddingSkill(false);
  };

  const handleAddSkill = () => {
    const exacta = sugerencias.find(
      (h) => h.nombre.toLowerCase() === newSkill.trim().toLowerCase()
    );
    const elegida = exacta ?? sugerencias[0];
    if (elegida) {
      agregarHabilidad(elegida);
      return;
    }
    if (newSkill.trim()) {
      setError(`«${newSkill.trim()}» no está en el catálogo de habilidades. Elige una de las sugerencias.`);
    }
    setAddingSkill(false);
  };

  const handleRemoveSkill = (id: string) => {
    setHabilidades((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleObligatoria = (id: string) => {
    setHabilidades((prev) =>
      prev.map((h) => (h.id === id ? { ...h, obligatoria: !h.obligatoria } : h))
    );
  };

  const agregarCarrera = () => {
    const limpia = newCarrera.trim();
    if (limpia && !carreras.some((c) => c.toLowerCase() === limpia.toLowerCase())) {
      setCarreras((prev) => [...prev, limpia].slice(0, 20));
    }
    setNewCarrera('');
  };

  const handleSave = async (pausar: boolean) => {
    if (titulo.trim().length < 3) {
      setError('Ingresa el título de la vacante (mínimo 3 caracteres).');
      return;
    }
    if (!enlaceValido(enlaceAplicar)) {
      setError('Indica dónde postularse: un enlace que empiece con https:// o un correo con mailto:.');
      return;
    }
    if (modalidad !== 'remoto' && !ciudad.trim()) {
      setError('Indica la ciudad de la vacante.');
      return;
    }
    setError(null);
    setGuardando(true);
    try {
      const guardada = await guardarEmpresaVacante(
        mode,
        {
          titulo,
          ciudad,
          estadoMx,
          modalidad,
          tipo,
          venceEn: fechaCierre,
          descripcion,
          enlaceAplicar,
          carreras,
          habilidades,
        },
        vacanteId
      );
      if (pausar && guardada.estado === 'vigente') {
        await cambiarEstadoEmpresaVacante(guardada.id, 'pausada');
      }
      router.push(`/empresa/vacantes/${guardada.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar la vacante.');
      setGuardando(false);
    }
  };

  if (notFound) {
    return (
      <div className="mx-auto w-full max-w-4xl py-4">
        <div className="rounded-2xl border border-linea bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-tinta">
            Vacante no encontrada
          </h1>
          <Link
            href="/empresa/vacantes"
            className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-marca px-4 text-sm font-semibold text-white"
          >
            Ver mis vacantes
          </Link>
        </div>
      </div>
    );
  }

  if (!cargado) {
    return (
      <div aria-busy="true" className="mx-auto w-full max-w-6xl">
        <span className="sr-only" role="status">Cargando la vacante…</span>
        <div aria-hidden="true">
          <div className="esqueleto h-8 w-56 rounded-lg" />
          <div className="esqueleto mt-2.5 h-3.5 w-72 max-w-full rounded-full" />
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
            <div className="rounded-2xl border border-linea bg-white p-5 sm:p-6">
              <div className="esqueleto h-4 w-36 rounded-full" />
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="mt-5">
                  <div className="esqueleto h-3 w-24 rounded-full" />
                  <div className="esqueleto mt-2 h-11 w-full rounded-xl" />
                </div>
              ))}
              <div className="esqueleto mt-5 h-28 w-full rounded-xl" />
            </div>
            <div className="esqueleto h-64 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  const previewCity = modalidad === 'remoto' ? 'Remoto' : ciudad.trim() || 'Ubicación por definir';

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-tinta [font-family:var(--font-talented-grotesk),Arial,sans-serif] sm:text-3xl">
          {mode === 'edit' ? 'Editar vacante' : 'Publicar vacante'}
        </h1>
        <p className="mt-1 text-sm text-pizarra">
          Completa los datos para que los estudiantes la encuentren
        </p>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSave(false);
          }}
          noValidate
          className="rounded-2xl border border-linea bg-white p-5 sm:p-6"
        >
          <h2 className="text-base font-bold text-tinta [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            Datos de la vacante
          </h2>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[#DC2626] bg-[#FEE2E2] px-4 py-2.5 text-sm font-medium text-[#991B1B]"
            >
              {error}
            </div>
          )}

          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor={`${baseId}-titulo`}
                className="block text-xs font-bold text-tinta"
              >
                Título de la vacante
              </label>
              <input
                id={`${baseId}-titulo`}
                type="text"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ej. Desarrollador/a Frontend Jr."
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[#C7C5DF] bg-white px-3.5 text-sm text-tinta focus-visible:border-marca focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`${baseId}-ciudad`}
                  className="block text-xs font-bold text-tinta"
                >
                  Ciudad
                </label>
                <input
                  id={`${baseId}-ciudad`}
                  type="text"
                  value={ciudad}
                  disabled={modalidad === 'remoto'}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder={modalidad === 'remoto' ? 'No aplica (remoto)' : 'Morelia'}
                  maxLength={100}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[#C7C5DF] bg-white px-3.5 text-sm text-tinta disabled:bg-fondo focus-visible:border-marca focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
                />
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-estado`}
                  className="block text-xs font-bold text-tinta"
                >
                  Estado
                </label>
                <input
                  id={`${baseId}-estado`}
                  type="text"
                  value={estadoMx}
                  disabled={modalidad === 'remoto'}
                  onChange={(e) => setEstadoMx(e.target.value)}
                  placeholder={modalidad === 'remoto' ? 'No aplica (remoto)' : 'Michoacán'}
                  maxLength={60}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[#C7C5DF] bg-white px-3.5 text-sm text-tinta disabled:bg-fondo focus-visible:border-marca focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
                />
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-cierre`}
                  className="block text-xs font-bold text-tinta"
                >
                  Fecha de cierre
                </label>
                <input
                  id={`${baseId}-cierre`}
                  type="date"
                  min={enDias(1)}
                  value={fechaCierre}
                  onChange={(e) => setFechaCierre(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[#C7C5DF] bg-white px-3.5 text-sm text-tinta focus-visible:border-marca focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <fieldset>
                <legend className="text-xs font-bold text-tinta">
                  Modalidad
                </legend>
                <div className="mt-2 space-y-2">
                  {MODALIDAD_OPTIONS.map((opt) => (
                    <label
                      key={opt}
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-tinta"
                    >
                      <input
                        type="radio"
                        name="modalidad"
                        value={opt}
                        checked={modalidad === opt}
                        onChange={() => setModalidad(opt)}
                        className="size-4 accent-marca"
                      />
                      <span>{MODALIDAD_LABELS[opt]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-xs font-bold text-tinta">
                  Tipo
                </legend>
                <div className="mt-2 space-y-2">
                  {TIPO_OPTIONS.map((opt) => (
                    <label
                      key={opt}
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-tinta"
                    >
                      <input
                        type="radio"
                        name="tipo"
                        value={opt}
                        checked={tipo === opt}
                        onChange={() => setTipo(opt)}
                        className="size-4 accent-marca"
                      />
                      <span>{TIPO_LABELS[opt]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <div>
              <label
                htmlFor={`${baseId}-enlace`}
                className="block text-xs font-bold text-tinta"
              >
                Dónde postularse
              </label>
              <input
                id={`${baseId}-enlace`}
                type="text"
                required
                value={enlaceAplicar}
                onChange={(e) => setEnlaceAplicar(e.target.value)}
                placeholder="https://tuempresa.com/empleos/123 o mailto:rh@tuempresa.com"
                maxLength={500}
                aria-describedby={`${baseId}-enlace-ayuda`}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[#C7C5DF] bg-white px-3.5 text-sm text-tinta focus-visible:border-marca focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
              />
              <p id={`${baseId}-enlace-ayuda`} className="mt-1 text-xs text-[#6B6A8A]">
                Los estudiantes se postulan en este enlace o correo.
              </p>
            </div>

            <div>
              <label
                htmlFor={`${baseId}-desc`}
                className="block text-xs font-bold text-tinta"
              >
                Descripción
              </label>
              <textarea
                id={`${baseId}-desc`}
                rows={4}
                maxLength={8000}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describe las actividades y el equipo"
                className="mt-1.5 w-full rounded-xl border border-[#C7C5DF] bg-white p-3.5 text-sm text-tinta placeholder:text-[#6B6A8A] focus-visible:border-marca focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
              />
            </div>

            <div>
              <p className="text-xs font-bold text-tinta">
                Habilidades requeridas
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {habilidades.map((skill) => (
                  <span
                    key={skill.id}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      skill.obligatoria ? 'bg-marca text-white' : 'bg-tinte text-marca'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleObligatoria(skill.id)}
                      aria-pressed={skill.obligatoria}
                      title="Cambiar entre obligatoria y deseable"
                      className="rounded-full"
                    >
                      {skill.nombre}
                      {skill.obligatoria ? '' : ' (deseable)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill.id)}
                      aria-label={`Quitar ${skill.nombre}`}
                      className="rounded-full p-0.5 hover:bg-[#DBD8FA]"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}

                {addingSkill ? (
                  <div className="relative inline-flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSkill();
                        } else if (e.key === 'Escape') {
                          setAddingSkill(false);
                          setNewSkill('');
                        }
                      }}
                      placeholder="Ej. SQL"
                      aria-label="Nueva habilidad"
                      autoFocus
                      className="h-8 w-40 rounded-full border border-marca px-3 text-xs text-tinta focus-visible:outline-none"
                      list={`${baseId}-sugerencias`}
                    />
                    <datalist id={`${baseId}-sugerencias`}>
                      {sugerencias.map((h) => (
                        <option key={h.id} value={h.nombre} />
                      ))}
                    </datalist>
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="h-8 rounded-full bg-marca px-3 text-xs font-semibold text-white"
                    >
                      Añadir
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingSkill(true)}
                    className="inline-flex items-center gap-1 rounded-full bg-tinte px-3 py-1 text-xs font-semibold text-marca hover:bg-[#DBD8FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Agregar
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-xs text-[#6B6A8A]">
                Toca una habilidad para marcarla como obligatoria (fondo morado) o deseable.
              </p>
            </div>

            <div>
              <label htmlFor={`${baseId}-carrera`} className="block text-xs font-bold text-tinta">
                Carreras (opcional)
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {carreras.map((c) => (
                  <span key={c} className="inline-flex items-center gap-1 rounded-full bg-tinte px-3 py-1 text-xs font-semibold text-marca">
                    {c}
                    <button
                      type="button"
                      onClick={() => setCarreras((prev) => prev.filter((x) => x !== c))}
                      aria-label={`Quitar ${c}`}
                      className="rounded-full p-0.5 hover:bg-[#DBD8FA]"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
                <input
                  id={`${baseId}-carrera`}
                  type="text"
                  value={newCarrera}
                  onChange={(e) => setNewCarrera(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      agregarCarrera();
                    }
                  }}
                  onBlur={agregarCarrera}
                  placeholder="Ej. Ingeniería en Sistemas"
                  maxLength={100}
                  className="h-8 min-w-48 rounded-full border border-[#C7C5DF] px-3 text-xs text-tinta"
                />
              </div>
              <p className="mt-1 text-xs text-[#6B6A8A]">Sin carreras, la vacante se muestra a estudiantes de cualquier carrera.</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="submit"
              disabled={guardando}
              className="min-h-11 disabled:opacity-60 rounded-xl bg-marca px-4 text-sm font-semibold text-white transition hover:bg-marca-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
            >
              {guardando ? 'Guardando…' : mode === 'edit' ? 'Guardar cambios' : 'Publicar vacante'}
            </button>
            <button
              type="button"
              disabled={guardando}
              onClick={() => void handleSave(true)}
              className="min-h-11 rounded-xl border border-marca bg-white px-4 text-sm font-semibold text-marca transition hover:bg-tinte focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
            >
              Guardar en pausa
            </button>
            <Link
              href={
                mode === 'edit' && vacanteId
                  ? `/empresa/vacantes/${vacanteId}`
                  : '/empresa/vacantes'
              }
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-marca bg-white px-4 text-sm font-semibold text-marca transition hover:bg-tinte focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
            >
              Cancelar
            </Link>
          </div>
        </form>

        <aside aria-label="Vista previa de la vacante" className="space-y-4">
          <div className="rounded-2xl border border-linea bg-white p-5">
            <p className="text-xs font-semibold tracking-wider text-[#6B6A8A] uppercase">
              VISTA PREVIA
            </p>
            <p className="mt-2 text-base font-bold text-tinta [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
              {titulo.trim() || 'Título de la vacante'}
            </p>
            <p className="mt-1 text-xs text-pizarra">
              {nombreEmpresa} · {previewCity}
              {modalidad !== 'remoto' ? ` · ${MODALIDAD_LABELS[modalidad]}` : ''}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-tinte px-3 py-1 text-xs font-semibold text-marca">
                {MODALIDAD_LABELS[modalidad]}
              </span>
              <span className="rounded-full bg-tinte px-3 py-1 text-xs font-semibold text-marca">
                {TIPO_LABELS[tipo]}
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#6B6A8A]">
              Así la verán los estudiantes en su feed de vacantes.
            </p>
          </div>

          <div className="rounded-xl border border-[#D99B52] bg-[#FEF6EB] p-4 text-xs leading-relaxed text-tinta">
            <strong className="font-bold">Calculado con IA.</strong> El
            porcentaje de coincidencia se calcula con las habilidades que
            indiques.
          </div>
        </aside>
      </div>
    </div>
  );
}
