'use client';

import { Plus, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import {
  cambiarEstadoEmpresaVacante,
  guardarEmpresaVacante,
  obtenerDetalleEmpresaVacante,
} from './empresaVacantesService';
import {
  EMPRESA_PROFILE,
  loadEmpresaVacantes,
  MODALIDAD_LABELS,
  saveEmpresaVacantes,
  TIPO_LABELS,
  type EmpresaVacante,
  type EstadoVacante,
  type ModalidadVacante,
  type TipoVacante,
} from './mockVacantes';

interface VacanteFormViewProps {
  mode: 'create' | 'edit';
  vacanteId?: string;
}

const MODALIDAD_OPTIONS: ModalidadVacante[] = [
  'remoto',
  'hibrido',
  'presencial',
];

const TIPO_OPTIONS: TipoVacante[] = ['residencia', 'primer_empleo'];

export function VacanteFormView({ mode, vacanteId }: VacanteFormViewProps) {
  const router = useRouter();
  const baseId = useId();

  const [titulo, setTitulo] = useState(
    mode === 'create' ? 'Desarrollador/a Frontend Jr.' : ''
  );
  const [ubicacion, setUbicacion] = useState(
    mode === 'create' ? 'Morelia, Mich.' : ''
  );
  const [fechaCierre, setFechaCierre] = useState('2026-11-30');
  const [modalidad, setModalidad] = useState<ModalidadVacante>('hibrido');
  const [tipo, setTipo] = useState<TipoVacante>('primer_empleo');
  const [sueldoMin, setSueldoMin] = useState('12000');
  const [sueldoMax, setSueldoMax] = useState('15000');
  const [descripcion, setDescripcion] = useState('');
  const [habilidades, setHabilidades] = useState<string[]>([
    'React',
    'TypeScript',
    'JavaScript',
    'Git',
  ]);
  const [addingSkill, setAddingSkill] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (mode !== 'edit' || !vacanteId) return;
    let active = true;
    obtenerDetalleEmpresaVacante(vacanteId).then((existing) => {
      if (!active) return;
      if (!existing) {
        setNotFound(true);
        return;
      }
      setTitulo(existing.tituloDetalle);
      setUbicacion(existing.ubicacion);
      setFechaCierre(existing.fechaCierre);
      setModalidad(existing.modalidad);
      setTipo(existing.tipo);
      setSueldoMin(String(existing.sueldoMin));
      setSueldoMax(String(existing.sueldoMax));
      setDescripcion(existing.descripcion);
      setHabilidades(existing.habilidades);
    });
    return () => {
      active = false;
    };
  }, [mode, vacanteId]);

  const handleAddSkill = () => {
    const clean = newSkill.trim();
    if (!clean) {
      setAddingSkill(false);
      return;
    }
    if (!habilidades.some((h) => h.toLowerCase() === clean.toLowerCase())) {
      setHabilidades((prev) => [...prev, clean]);
    }
    setNewSkill('');
    setAddingSkill(false);
  };

  const handleRemoveSkill = (skill: string) => {
    setHabilidades((prev) => prev.filter((item) => item !== skill));
  };

  const handleSave = async (targetEstado: EstadoVacante) => {
    const cleanTitle = titulo.trim();
    const cleanLocation =
      modalidad === 'remoto' ? 'Remoto' : ubicacion.trim() || 'Morelia, Mich.';
    const min = Number(sueldoMin.replace(/[^0-9]/g, '')) || 0;
    const max = Number(sueldoMax.replace(/[^0-9]/g, '')) || 0;

    if (!cleanTitle) {
      setError('Ingresa el título de la vacante.');
      return;
    }
    if (min > 0 && max > 0 && min > max) {
      setError('El sueldo mínimo no puede ser mayor que el sueldo máximo.');
      return;
    }
    setError(null);

    const apiResult = await guardarEmpresaVacante(
      mode,
      {
        titulo: cleanTitle,
        ubicacion: cleanLocation,
        modalidad,
        tipo,
        fechaCierre,
        descripcion: descripcion.trim(),
        habilidades,
      },
      vacanteId
    );

    if (apiResult.ok && apiResult.vacante) {
      if (targetEstado === 'pausada' || targetEstado === 'cerrada') {
        await cambiarEstadoEmpresaVacante(apiResult.vacante.id, targetEstado);
      }
      router.push(`/empresa/vacantes/${apiResult.vacante.id}`);
      return;
    }

    const all = loadEmpresaVacantes();

    if (mode === 'edit' && vacanteId) {
      const updated = all.map((v) =>
        v.id === vacanteId
          ? {
              ...v,
              titulo: cleanTitle,
              tituloDetalle: cleanTitle,
              ubicacion: cleanLocation,
              modalidad,
              tipo,
              estado: targetEstado,
              sueldoMin: min,
              sueldoMax: max,
              fechaCierre,
              descripcion: descripcion.trim(),
              habilidades,
            }
          : v
      );
      saveEmpresaVacantes(updated);
      router.push(`/empresa/vacantes/${vacanteId}`);
      return;
    }

    const slug =
      cleanTitle
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'vacante';
    const newId = `${slug}-${Date.now().toString(36)}`;

    const created: EmpresaVacante = {
      id: newId,
      titulo: cleanTitle,
      tituloDetalle: cleanTitle,
      ubicacion: cleanLocation,
      modalidad,
      tipo,
      estado: targetEstado,
      sueldoMin: min,
      sueldoMax: max,
      fechaCierre,
      descripcion: descripcion.trim(),
      habilidades,
      candidatosCount: 0,
      matchPromedio: 0,
      vistas: 0,
      guardados: 0,
      candidatos: [],
    };

    saveEmpresaVacantes([created, ...all]);
    router.push('/empresa/vacantes');
  };

  if (notFound) {
    return (
      <div className="mx-auto w-full max-w-4xl py-4">
        <div className="rounded-2xl border border-[#E4E3F1] bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-[#12122B]">
            Vacante no encontrada
          </h1>
          <Link
            href="/empresa/vacantes"
            className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#3730A3] px-4 text-sm font-semibold text-white"
          >
            Volver a vacantes
          </Link>
        </div>
      </div>
    );
  }

  const previewCity =
    modalidad === 'remoto'
      ? 'Remoto'
      : ubicacion.split(',')[0]?.trim() || 'Ubicación por definir';

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif] sm:text-3xl">
          {mode === 'edit' ? 'Editar vacante' : 'Publicar vacante'}
        </h1>
        <p className="mt-1 text-sm text-[#4A4A68]">
          Completa los datos para que los estudiantes la encuentren
        </p>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave('activa');
          }}
          noValidate
          className="rounded-2xl border border-[#E4E3F1] bg-white p-5 sm:p-6"
        >
          <h2 className="text-base font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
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
                className="block text-xs font-bold text-[#12122B]"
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
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[#C7C5DF] bg-white px-3.5 text-sm text-[#12122B] focus-visible:border-[#3730A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`${baseId}-ubicacion`}
                  className="block text-xs font-bold text-[#12122B]"
                >
                  Ubicación
                </label>
                <input
                  id={`${baseId}-ubicacion`}
                  type="text"
                  value={ubicacion}
                  onChange={(e) => setUbicacion(e.target.value)}
                  placeholder="Morelia, Mich."
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[#C7C5DF] bg-white px-3.5 text-sm text-[#12122B] focus-visible:border-[#3730A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
                />
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-cierre`}
                  className="block text-xs font-bold text-[#12122B]"
                >
                  Fecha de cierre
                </label>
                <input
                  id={`${baseId}-cierre`}
                  type="date"
                  value={fechaCierre}
                  onChange={(e) => setFechaCierre(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[#C7C5DF] bg-white px-3.5 text-sm text-[#12122B] focus-visible:border-[#3730A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <fieldset>
                <legend className="text-xs font-bold text-[#12122B]">
                  Modalidad
                </legend>
                <div className="mt-2 space-y-2">
                  {MODALIDAD_OPTIONS.map((opt) => (
                    <label
                      key={opt}
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-[#12122B]"
                    >
                      <input
                        type="radio"
                        name="modalidad"
                        value={opt}
                        checked={modalidad === opt}
                        onChange={() => setModalidad(opt)}
                        className="size-4 accent-[#3730A3]"
                      />
                      <span>{MODALIDAD_LABELS[opt]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-xs font-bold text-[#12122B]">
                  Tipo
                </legend>
                <div className="mt-2 space-y-2">
                  {TIPO_OPTIONS.map((opt) => (
                    <label
                      key={opt}
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-[#12122B]"
                    >
                      <input
                        type="radio"
                        name="tipo"
                        value={opt}
                        checked={tipo === opt}
                        onChange={() => setTipo(opt)}
                        className="size-4 accent-[#3730A3]"
                      />
                      <span>{TIPO_LABELS[opt]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`${baseId}-min`}
                  className="block text-xs font-bold text-[#12122B]"
                >
                  Sueldo mensual mínimo (MXN)
                </label>
                <input
                  id={`${baseId}-min`}
                  type="number"
                  min={0}
                  step={500}
                  value={sueldoMin}
                  onChange={(e) => setSueldoMin(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[#C7C5DF] bg-white px-3.5 text-sm text-[#12122B] focus-visible:border-[#3730A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
                />
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-max`}
                  className="block text-xs font-bold text-[#12122B]"
                >
                  Sueldo mensual máximo (MXN)
                </label>
                <input
                  id={`${baseId}-max`}
                  type="number"
                  min={0}
                  step={500}
                  value={sueldoMax}
                  onChange={(e) => setSueldoMax(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[#C7C5DF] bg-white px-3.5 text-sm text-[#12122B] focus-visible:border-[#3730A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={`${baseId}-desc`}
                className="block text-xs font-bold text-[#12122B]"
              >
                Descripción
              </label>
              <textarea
                id={`${baseId}-desc`}
                rows={4}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describe las actividades y el equipo"
                className="mt-1.5 w-full rounded-xl border border-[#C7C5DF] bg-white p-3.5 text-sm text-[#12122B] placeholder:text-[#6B6A8A] focus-visible:border-[#3730A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
              />
            </div>

            <div>
              <p className="text-xs font-bold text-[#12122B]">
                Habilidades requeridas
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {habilidades.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-full bg-[#EEEDFC] px-3 py-1 text-xs font-semibold text-[#3730A3]"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Quitar ${skill}`}
                      className="rounded-full p-0.5 hover:bg-[#DBD8FA]"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}

                {addingSkill ? (
                  <div className="inline-flex items-center gap-1.5">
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
                      className="h-8 w-28 rounded-full border border-[#3730A3] px-3 text-xs text-[#12122B] focus-visible:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="h-8 rounded-full bg-[#3730A3] px-3 text-xs font-semibold text-white"
                    >
                      Añadir
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingSkill(true)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#EEEDFC] px-3 py-1 text-xs font-semibold text-[#3730A3] hover:bg-[#DBD8FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Agregar
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-[#3730A3] px-4 text-sm font-semibold text-white transition hover:bg-[#2E2785] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
            >
              {mode === 'edit' ? 'Guardar cambios' : 'Publicar vacante'}
            </button>
            <button
              type="button"
              onClick={() => handleSave('borrador')}
              className="min-h-11 rounded-xl border border-[#3730A3] bg-white px-4 text-sm font-semibold text-[#3730A3] transition hover:bg-[#EEEDFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
            >
              Guardar borrador
            </button>
            <Link
              href={
                mode === 'edit' && vacanteId
                  ? `/empresa/vacantes/${vacanteId}`
                  : '/empresa/vacantes'
              }
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#3730A3] bg-white px-4 text-sm font-semibold text-[#3730A3] transition hover:bg-[#EEEDFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
            >
              Cancelar
            </Link>
          </div>
        </form>

        <aside aria-label="Vista previa de la vacante" className="space-y-4">
          <div className="rounded-2xl border border-[#E4E3F1] bg-white p-5">
            <p className="text-xs font-semibold tracking-wider text-[#6B6A8A] uppercase">
              VISTA PREVIA
            </p>
            <p className="mt-2 text-base font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
              {titulo.trim() || 'Título de la vacante'}
            </p>
            <p className="mt-1 text-xs text-[#4A4A68]">
              {EMPRESA_PROFILE.nombre} · {previewCity}
              {modalidad !== 'remoto' ? ` · ${MODALIDAD_LABELS[modalidad]}` : ''}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-[#EEEDFC] px-3 py-1 text-xs font-semibold text-[#3730A3]">
                {MODALIDAD_LABELS[modalidad]}
              </span>
              <span className="rounded-full bg-[#EEEDFC] px-3 py-1 text-xs font-semibold text-[#3730A3]">
                {TIPO_LABELS[tipo]}
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#6B6A8A]">
              Así la verán los estudiantes en su feed de vacantes.
            </p>
          </div>

          <div className="rounded-xl border border-[#D99B52] bg-[#FEF6EB] p-4 text-xs leading-relaxed text-[#12122B]">
            <strong className="font-bold">Calculado con IA.</strong> El
            porcentaje de coincidencia se calcula con las habilidades que
            indiques.
          </div>
        </aside>
      </div>
    </div>
  );
}
