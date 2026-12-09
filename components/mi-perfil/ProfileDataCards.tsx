"use client";

import { useEffect, useState } from "react";
import {
  type CambiosPerfilPayload,
  type CatalogHabilidad,
  type EstudioItem,
  type EstudioNivel,
  type EstudioPayload,
  type ExperienciaItem,
  type ExperienciaPayload,
  type ExperienciaTipo,
  type HabilidadItem,
  MCER_LEVELS,
  NIVEL_ESTUDIO_LABELS,
  SKILL_LEVELS,
  TIPO_EXPERIENCIA_LABELS,
} from "./types";

interface ProfileDataCardsProps {
  academic: {
    institucion: string | null;
    carrera: string | null;
    semestre: number | null;
    es_egresado: boolean;
  };
  estudios: EstudioItem[];
  experiencias: ExperienciaItem[];
  habilidades: HabilidadItem[];
  idiomas: HabilidadItem[];
  disabled?: boolean;
  onSaveAcademic: (cambios: CambiosPerfilPayload) => Promise<boolean>;
  onCreateEstudio: (payload: EstudioPayload) => Promise<boolean>;
  onUpdateEstudio: (id: string, payload: EstudioPayload) => Promise<boolean>;
  onDeleteEstudio: (id: string) => Promise<boolean>;
  onCreateExperiencia: (payload: ExperienciaPayload) => Promise<boolean>;
  onUpdateExperiencia: (
    id: string,
    payload: ExperienciaPayload,
  ) => Promise<boolean>;
  onDeleteExperiencia: (id: string) => Promise<boolean>;
  onSearchCatalog: (
    q: string,
    categoria?: CatalogHabilidad["categoria"],
    limite?: number,
  ) => Promise<CatalogHabilidad[]>;
  onAssignHabilidad: (
    habilidadId: string,
    payload: { nivel?: number | null; evidencia?: string | null },
  ) => Promise<boolean>;
  onRemoveHabilidad: (habilidadId: string) => Promise<boolean>;
}

const EMPTY_ESTUDIO_DRAFT: EstudioPayload = {
  institucion: "",
  titulo: null,
  nivel: "ingenieria",
  fecha_inicio: null,
  fecha_fin: null,
  en_curso: true,
};

const EMPTY_EXPERIENCIA_DRAFT: ExperienciaPayload = {
  organizacion: "",
  puesto: null,
  tipo: "residencia",
  descripcion: null,
  fecha_inicio: null,
  fecha_fin: null,
};

function formatDateRange(start: string | null, end: string | null, ongoing = false) {
  if (!start && !end && !ongoing) return null;
  const startTxt = start ?? "";
  const endTxt = ongoing ? "En curso" : end ?? "";
  if (startTxt && endTxt) return `${startTxt} – ${endTxt}`;
  return startTxt || endTxt;
}

export function ProfileDataCards({
  academic,
  estudios,
  experiencias,
  habilidades,
  idiomas,
  disabled = false,
  onSaveAcademic,
  onCreateEstudio,
  onUpdateEstudio,
  onDeleteEstudio,
  onCreateExperiencia,
  onUpdateExperiencia,
  onDeleteExperiencia,
  onSearchCatalog,
  onAssignHabilidad,
  onRemoveHabilidad,
}: ProfileDataCardsProps) {
  // --- Datos académicos principales (PATCH /perfil) ---
  const [editingAcademic, setEditingAcademic] = useState(false);
  const [acadInst, setAcadInst] = useState(academic.institucion ?? "");
  const [acadCareer, setAcadCareer] = useState(academic.carrera ?? "");
  const [acadSemestre, setAcadSemestre] = useState(
    academic.semestre ? String(academic.semestre) : "",
  );
  const [acadEgresado, setAcadEgresado] = useState(academic.es_egresado);
  const [acadError, setAcadError] = useState<string | null>(null);
  const [savingAcad, setSavingAcad] = useState(false);

  // --- Lista de estudios (POST/PUT/DELETE /perfil/estudios) ---
  const [studyFormMode, setStudyFormMode] = useState<"closed" | "add" | string>(
    "closed",
  );
  const [studyDraft, setStudyDraft] =
    useState<EstudioPayload>(EMPTY_ESTUDIO_DRAFT);
  const [studyError, setStudyError] = useState<string | null>(null);
  const [savingStudy, setSavingStudy] = useState(false);

  // --- Lista de experiencias (POST/PUT/DELETE /perfil/experiencias) ---
  const [expFormMode, setExpFormMode] = useState<"closed" | "add" | string>(
    "closed",
  );
  const [expDraft, setExpDraft] = useState<ExperienciaPayload>(
    EMPTY_EXPERIENCIA_DRAFT,
  );
  const [expError, setExpError] = useState<string | null>(null);
  const [savingExp, setSavingExp] = useState(false);

  // --- Habilidades (GET /habilidades + PUT/DELETE /perfil/habilidades) ---
  const [addingSkill, setAddingSkill] = useState(false);
  const [skillQuery, setSkillQuery] = useState("");
  const [skillResults, setSkillResults] = useState<CatalogHabilidad[]>([]);
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [selectedSkillLevel, setSelectedSkillLevel] = useState<string>("");
  const [loadingSkills, setLoadingSkills] = useState(false);
  const [savingSkill, setSavingSkill] = useState(false);
  const [skillError, setSkillError] = useState<string | null>(null);

  // --- Idiomas (GET /habilidades?categoria=idioma + PUT/DELETE /perfil/habilidades) ---
  const [addingLanguage, setAddingLanguage] = useState(false);
  const [languageCatalog, setLanguageCatalog] = useState<CatalogHabilidad[]>(
    [],
  );
  const [selectedLangId, setSelectedLangId] = useState("");
  const [selectedLangLevel, setSelectedLangLevel] = useState<number>(4);
  const [loadingLanguages, setLoadingLanguages] = useState(false);
  const [savingLanguage, setSavingLanguage] = useState(false);
  const [languageError, setLanguageError] = useState<string | null>(null);

  useEffect(() => {
    if (!addingSkill) return;
    let active = true;
    const timer = setTimeout(async () => {
      setLoadingSkills(true);
      const list = await onSearchCatalog(skillQuery, undefined, 25);
      if (!active) return;
      const existingIds = new Set(habilidades.map((h) => h.id));
      const filtered = list.filter(
        (item) => item.categoria !== "idioma" && !existingIds.has(item.id),
      );
      setSkillResults(filtered);
      setSelectedSkillId((prev) =>
        filtered.some((item) => item.id === prev)
          ? prev
          : filtered[0]?.id ?? "",
      );
      setLoadingSkills(false);
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [addingSkill, skillQuery, habilidades, onSearchCatalog]);

  useEffect(() => {
    if (!addingLanguage) return;
    let active = true;
    void (async () => {
      setLoadingLanguages(true);
      const list = await onSearchCatalog("", "idioma", 50);
      if (!active) return;
      const existingIds = new Set(idiomas.map((item) => item.id));
      const available = list.filter((item) => !existingIds.has(item.id));
      setLanguageCatalog(available);
      setSelectedLangId(available[0]?.id ?? "");
      setLoadingLanguages(false);
    })();
    return () => {
      active = false;
    };
  }, [addingLanguage, idiomas, onSearchCatalog]);

  const openAcademicEditor = () => {
    setAcadInst(academic.institucion ?? "");
    setAcadCareer(academic.carrera ?? "");
    setAcadSemestre(academic.semestre ? String(academic.semestre) : "");
    setAcadEgresado(academic.es_egresado);
    setAcadError(null);
    setEditingAcademic(true);
  };

  const handleSaveAcademic = async (event: React.FormEvent) => {
    event.preventDefault();
    const inst = acadInst.trim();
    const career = acadCareer.trim();
    const semRaw = acadSemestre.trim();

    if (inst.length < 2) {
      setAcadError("La institución debe tener al menos 2 caracteres.");
      return;
    }
    if (career.length < 2) {
      setAcadError("La carrera debe tener al menos 2 caracteres.");
      return;
    }

    let semestreNum: number | null = null;
    if (semRaw) {
      const parsed = Number(semRaw);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 20) {
        setAcadError("El semestre debe ser un número entero entre 1 y 20.");
        return;
      }
      semestreNum = parsed;
    }

    setAcadError(null);
    setSavingAcad(true);
    const ok = await onSaveAcademic({
      institucion: inst,
      carrera: career,
      semestre: semestreNum,
      es_egresado: acadEgresado,
    });
    setSavingAcad(false);
    if (ok) {
      setEditingAcademic(false);
    }
  };

  const openAddStudy = () => {
    setStudyDraft({
      ...EMPTY_ESTUDIO_DRAFT,
      institucion: academic.institucion ?? "",
    });
    setStudyError(null);
    setStudyFormMode("add");
  };

  const openEditStudy = (item: EstudioItem) => {
    setStudyDraft({
      institucion: item.institucion,
      titulo: item.titulo,
      nivel: item.nivel,
      fecha_inicio: item.fecha_inicio,
      fecha_fin: item.fecha_fin,
      en_curso: item.en_curso,
    });
    setStudyError(null);
    setStudyFormMode(item.id);
  };

  const handleSaveStudy = async (event: React.FormEvent) => {
    event.preventDefault();
    const inst = studyDraft.institucion.trim();
    if (inst.length < 2) {
      setStudyError("La institución debe tener al menos 2 caracteres.");
      return;
    }
    if (studyDraft.en_curso && studyDraft.fecha_fin) {
      setStudyError("Un estudio en curso no lleva fecha de fin.");
      return;
    }
    if (
      studyDraft.fecha_inicio &&
      studyDraft.fecha_fin &&
      studyDraft.fecha_fin < studyDraft.fecha_inicio
    ) {
      setStudyError(
        "La fecha de fin no puede ser anterior a la fecha de inicio.",
      );
      return;
    }

    const payload: EstudioPayload = {
      institucion: inst,
      titulo: studyDraft.titulo?.trim() || null,
      nivel: studyDraft.nivel ?? null,
      fecha_inicio: studyDraft.fecha_inicio || null,
      fecha_fin: studyDraft.en_curso ? null : studyDraft.fecha_fin || null,
      en_curso: studyDraft.en_curso,
    };

    setStudyError(null);
    setSavingStudy(true);
    const ok =
      studyFormMode === "add"
        ? await onCreateEstudio(payload)
        : await onUpdateEstudio(studyFormMode, payload);
    setSavingStudy(false);
    if (ok) {
      setStudyFormMode("closed");
    }
  };

  const openAddExp = () => {
    setExpDraft(EMPTY_EXPERIENCIA_DRAFT);
    setExpError(null);
    setExpFormMode("add");
  };

  const openEditExp = (item: ExperienciaItem) => {
    setExpDraft({
      organizacion: item.organizacion,
      puesto: item.puesto,
      tipo: item.tipo,
      descripcion: item.descripcion,
      fecha_inicio: item.fecha_inicio,
      fecha_fin: item.fecha_fin,
    });
    setExpError(null);
    setExpFormMode(item.id);
  };

  const handleSaveExp = async (event: React.FormEvent) => {
    event.preventDefault();
    const org = expDraft.organizacion.trim();
    if (org.length < 2) {
      setExpError("La organización debe tener al menos 2 caracteres.");
      return;
    }
    if (
      expDraft.fecha_inicio &&
      expDraft.fecha_fin &&
      expDraft.fecha_fin < expDraft.fecha_inicio
    ) {
      setExpError(
        "La fecha de fin no puede ser anterior a la fecha de inicio.",
      );
      return;
    }

    const payload: ExperienciaPayload = {
      organizacion: org,
      puesto: expDraft.puesto?.trim() || null,
      tipo: expDraft.tipo,
      descripcion: expDraft.descripcion?.trim() || null,
      fecha_inicio: expDraft.fecha_inicio || null,
      fecha_fin: expDraft.fecha_fin || null,
    };

    setExpError(null);
    setSavingExp(true);
    const ok =
      expFormMode === "add"
        ? await onCreateExperiencia(payload)
        : await onUpdateExperiencia(expFormMode, payload);
    setSavingExp(false);
    if (ok) {
      setExpFormMode("closed");
    }
  };

  const handleAssignSkillSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedSkillId) {
      setSkillError("Selecciona una habilidad del catálogo.");
      return;
    }
    setSkillError(null);
    setSavingSkill(true);
    const nivel = selectedSkillLevel ? Number(selectedSkillLevel) : null;
    const ok = await onAssignHabilidad(selectedSkillId, { nivel });
    setSavingSkill(false);
    if (ok) {
      setSkillQuery("");
      setSelectedSkillLevel("");
      setAddingSkill(false);
    }
  };

  const handleAssignLanguageSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedLangId) {
      setLanguageError("Selecciona un idioma del catálogo.");
      return;
    }
    setLanguageError(null);
    setSavingLanguage(true);
    const ok = await onAssignHabilidad(selectedLangId, {
      nivel: selectedLangLevel,
    });
    setSavingLanguage(false);
    if (ok) {
      setAddingLanguage(false);
    }
  };

  const academicSubtitle = [
    academic.carrera,
    academic.es_egresado
      ? "Egresado"
      : academic.semestre
        ? `${academic.semestre}.º semestre`
        : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex flex-col gap-3.5">
      {/* ESTUDIOS */}
      <section className="bg-white border border-[#E4E3F1] rounded-2xl p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-normal uppercase tracking-wide text-[#4A4A68]">
            ESTUDIOS
          </h3>
          <div className="flex items-center gap-3">
            {!editingAcademic ? (
              <button
                type="button"
                disabled={disabled}
                onClick={openAcademicEditor}
                className="text-[13px] font-bold text-[#3730A3] hover:underline disabled:opacity-50 cursor-pointer"
              >
                Editar
              </button>
            ) : null}
            {studyFormMode === "closed" ? (
              <button
                type="button"
                disabled={disabled}
                onClick={openAddStudy}
                className="text-[13px] font-bold text-[#3730A3] hover:underline disabled:opacity-50 cursor-pointer"
              >
                + Agregar
              </button>
            ) : null}
          </div>
        </div>

        {editingAcademic ? (
          <form onSubmit={handleSaveAcademic} className="mt-3 space-y-2.5">
            <div>
              <label
                htmlFor="acad-institucion"
                className="block text-[12px] font-bold text-[#4A4A68] mb-1"
              >
                Institución principal
              </label>
              <input
                id="acad-institucion"
                name="institucion"
                type="text"
                value={acadInst}
                onChange={(event) => setAcadInst(event.target.value)}
                placeholder="Ej. Instituto Tecnológico de Morelia"
                className="w-full rounded-xl border border-[#E4E3F1] px-3 py-2 text-[14px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="acad-carrera"
                  className="block text-[12px] font-bold text-[#4A4A68] mb-1"
                >
                  Carrera
                </label>
                <input
                  id="acad-carrera"
                  name="carrera"
                  type="text"
                  value={acadCareer}
                  onChange={(event) => setAcadCareer(event.target.value)}
                  placeholder="Ej. Ing. en Sistemas"
                  className="w-full rounded-xl border border-[#E4E3F1] px-3 py-2 text-[14px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
                />
              </div>

              <div>
                <label
                  htmlFor="acad-semestre"
                  className="block text-[12px] font-bold text-[#4A4A68] mb-1"
                >
                  Semestre (1–20)
                </label>
                <input
                  id="acad-semestre"
                  name="semestre"
                  type="number"
                  min={1}
                  max={20}
                  value={acadSemestre}
                  onChange={(event) => setAcadSemestre(event.target.value)}
                  placeholder="Ej. 7"
                  className="w-full rounded-xl border border-[#E4E3F1] px-3 py-2 text-[14px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
                />
              </div>
            </div>

            <label
              htmlFor="acad-egresado"
              className="inline-flex items-center gap-2 text-[13px] text-[#12122B] cursor-pointer"
            >
              <input
                id="acad-egresado"
                name="es_egresado"
                type="checkbox"
                checked={acadEgresado}
                onChange={(event) => setAcadEgresado(event.target.checked)}
                className="h-4 w-4 accent-[#3730A3]"
              />
              <span>Soy egresado / egresada</span>
            </label>

            {acadError ? (
              <p role="alert" className="text-[12px] font-medium text-[#B42318]">
                {acadError}
              </p>
            ) : null}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingAcademic(false)}
                className="min-h-[36px] px-3 rounded-lg border border-[#E4E3F1] text-[13px] font-bold text-[#4A4A68] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingAcad}
                className="min-h-[36px] px-4 rounded-lg bg-[#3730A3] text-[13px] font-bold text-white disabled:opacity-60 cursor-pointer"
              >
                {savingAcad ? "Guardando…" : "Guardar"}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-2">
            <p className="text-[16px] font-bold text-[#12122B]">
              {academic.institucion || "Sin institución registrada"}
            </p>
            <p className="mt-0.5 text-[13px] text-[#4A4A68]">
              {academicSubtitle || "Agrega tu carrera y semestre actual"}
            </p>
          </div>
        )}

        {estudios.length > 0 ? (
          <ul className="mt-3 pt-3 border-t border-[#E4E3F1] space-y-2.5">
            {estudios.map((item) => {
              const range = formatDateRange(
                item.fecha_inicio,
                item.fecha_fin,
                item.en_curso,
              );
              const nivelLabel = item.nivel
                ? NIVEL_ESTUDIO_LABELS[item.nivel] ?? item.nivel
                : null;

              return (
                <li
                  key={item.id}
                  className="rounded-xl bg-[#F7F6FC] border border-[#E4E3F1] px-3 py-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-[14px] font-bold text-[#12122B]">
                          {item.institucion}
                        </p>
                        {item.origen === "extraido_cv" ? (
                          <span className="rounded-full bg-[#DCD9FA] px-2 py-0.5 text-[11px] font-bold text-[#3730A3]">
                            Extraído del CV
                          </span>
                        ) : null}
                      </div>
                      {item.titulo || nivelLabel ? (
                        <p className="text-[13px] text-[#4A4A68]">
                          {[nivelLabel, item.titulo].filter(Boolean).join(" · ")}
                        </p>
                      ) : null}
                      {range ? (
                        <p className="text-[12px] text-[#6B6A8A] mt-0.5">
                          {range}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2 shrink-0 text-[12px]">
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => openEditStudy(item)}
                        className="font-bold text-[#3730A3] hover:underline cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => void onDeleteEstudio(item.id)}
                        className="font-bold text-[#B42318] hover:underline cursor-pointer"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : null}

        {studyFormMode !== "closed" ? (
          <form
            onSubmit={handleSaveStudy}
            className="mt-3 pt-3 border-t border-[#E4E3F1] space-y-2.5"
          >
            <p className="text-[13px] font-bold text-[#12122B]">
              {studyFormMode === "add" ? "Nuevo estudio" : "Editar estudio"}
            </p>
            <input
              id="study-institucion"
              name="study_institucion"
              type="text"
              value={studyDraft.institucion}
              onChange={(event) =>
                setStudyDraft({ ...studyDraft, institucion: event.target.value })
              }
              aria-label="Institución del estudio"
              placeholder="Institución (obligatorio)"
              className="w-full rounded-xl border border-[#E4E3F1] px-3 py-2 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                id="study-titulo"
                name="study_titulo"
                type="text"
                value={studyDraft.titulo ?? ""}
                onChange={(event) =>
                  setStudyDraft({ ...studyDraft, titulo: event.target.value })
                }
                aria-label="Título o carrera"
                placeholder="Título o carrera"
                className="w-full rounded-xl border border-[#E4E3F1] px-3 py-2 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
              />
              <select
                id="study-nivel"
                name="study_nivel"
                value={studyDraft.nivel ?? ""}
                onChange={(event) =>
                  setStudyDraft({
                    ...studyDraft,
                    nivel: (event.target.value || null) as EstudioNivel | null,
                  })
                }
                aria-label="Nivel de estudio"
                className="w-full rounded-xl border border-[#E4E3F1] bg-white px-3 py-2 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
              >
                <option value="">Nivel (opcional)</option>
                {Object.entries(NIVEL_ESTUDIO_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="study-inicio"
                  className="block text-[11px] font-bold text-[#4A4A68] mb-1"
                >
                  Fecha de inicio
                </label>
                <input
                  id="study-inicio"
                  name="study_fecha_inicio"
                  type="date"
                  value={studyDraft.fecha_inicio ?? ""}
                  onChange={(event) =>
                    setStudyDraft({
                      ...studyDraft,
                      fecha_inicio: event.target.value || null,
                    })
                  }
                  className="w-full rounded-xl border border-[#E4E3F1] px-3 py-1.5 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
                />
              </div>
              <div>
                <label
                  htmlFor="study-fin"
                  className="block text-[11px] font-bold text-[#4A4A68] mb-1"
                >
                  Fecha de fin
                </label>
                <input
                  id="study-fin"
                  name="study_fecha_fin"
                  type="date"
                  disabled={studyDraft.en_curso}
                  value={studyDraft.en_curso ? "" : studyDraft.fecha_fin ?? ""}
                  onChange={(event) =>
                    setStudyDraft({
                      ...studyDraft,
                      fecha_fin: event.target.value || null,
                    })
                  }
                  className="w-full rounded-xl border border-[#E4E3F1] px-3 py-1.5 text-[13px] text-[#12122B] disabled:bg-[#F7F6FC] focus:outline-none focus:border-[#3730A3]"
                />
              </div>
            </div>
            <label
              htmlFor="study-en-curso"
              className="inline-flex items-center gap-2 text-[13px] text-[#12122B] cursor-pointer"
            >
              <input
                id="study-en-curso"
                name="study_en_curso"
                type="checkbox"
                checked={studyDraft.en_curso}
                onChange={(event) =>
                  setStudyDraft({
                    ...studyDraft,
                    en_curso: event.target.checked,
                    fecha_fin: event.target.checked ? null : studyDraft.fecha_fin,
                  })
                }
                className="h-4 w-4 accent-[#3730A3]"
              />
              <span>Actualmente en curso</span>
            </label>
            {studyError ? (
              <p role="alert" className="text-[12px] font-medium text-[#B42318]">
                {studyError}
              </p>
            ) : null}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStudyFormMode("closed")}
                className="min-h-[36px] px-3 rounded-lg border border-[#E4E3F1] text-[13px] font-bold text-[#4A4A68] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingStudy}
                className="min-h-[36px] px-4 rounded-lg bg-[#3730A3] text-[13px] font-bold text-white disabled:opacity-60 cursor-pointer"
              >
                {savingStudy ? "Guardando…" : "Guardar estudio"}
              </button>
            </div>
          </form>
        ) : null}
      </section>

      {/* EXPERIENCIA */}
      <section className="bg-white border border-[#E4E3F1] rounded-2xl p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-normal uppercase tracking-wide text-[#4A4A68]">
            EXPERIENCIA
          </h3>
          {expFormMode === "closed" ? (
            <button
              type="button"
              disabled={disabled}
              onClick={openAddExp}
              className="text-[13px] font-bold text-[#3730A3] hover:underline disabled:opacity-50 cursor-pointer"
            >
              + Agregar
            </button>
          ) : null}
        </div>

        {experiencias.length > 0 ? (
          <ul className="mt-2.5 space-y-2.5">
            {experiencias.map((exp) => {
              const range = formatDateRange(exp.fecha_inicio, exp.fecha_fin);
              const tipoLabel =
                TIPO_EXPERIENCIA_LABELS[exp.tipo] ?? exp.tipo;

              return (
                <li
                  key={exp.id}
                  className="rounded-xl bg-[#F7F6FC] border border-[#E4E3F1] px-3 py-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-[15px] font-bold text-[#12122B]">
                          {exp.puesto
                            ? `${tipoLabel} · ${exp.puesto}`
                            : exp.organizacion}
                        </p>
                        {exp.origen === "extraido_cv" ? (
                          <span className="rounded-full bg-[#DCD9FA] px-2 py-0.5 text-[11px] font-bold text-[#3730A3]">
                            Extraído del CV
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[13px] text-[#4A4A68]">
                        {exp.organizacion}
                        {range ? ` · ${range}` : ""}
                      </p>
                      {exp.descripcion ? (
                        <p className="mt-1 text-[12px] text-[#4A4A68]">
                          {exp.descripcion}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2 shrink-0 text-[12px]">
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => openEditExp(exp)}
                        className="font-bold text-[#3730A3] hover:underline cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => void onDeleteExperiencia(exp.id)}
                        className="font-bold text-[#B42318] hover:underline cursor-pointer"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-[13px] text-[#4A4A68]">
            Aún no registras experiencias, residencias o proyectos.
          </p>
        )}

        {expFormMode !== "closed" ? (
          <form
            onSubmit={handleSaveExp}
            className="mt-3 pt-3 border-t border-[#E4E3F1] space-y-2.5"
          >
            <p className="text-[13px] font-bold text-[#12122B]">
              {expFormMode === "add"
                ? "Nueva experiencia"
                : "Editar experiencia"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                id="exp-organizacion"
                name="exp_organizacion"
                type="text"
                value={expDraft.organizacion}
                onChange={(event) =>
                  setExpDraft({ ...expDraft, organizacion: event.target.value })
                }
                aria-label="Organización o empresa"
                placeholder="Organización (obligatorio)"
                className="w-full rounded-xl border border-[#E4E3F1] px-3 py-2 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
              />
              <input
                id="exp-puesto"
                name="exp_puesto"
                type="text"
                value={expDraft.puesto ?? ""}
                onChange={(event) =>
                  setExpDraft({ ...expDraft, puesto: event.target.value })
                }
                aria-label="Puesto o rol"
                placeholder="Puesto (ej. Desarrollador web)"
                className="w-full rounded-xl border border-[#E4E3F1] px-3 py-2 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
              />
            </div>

            <select
              id="exp-tipo"
              name="exp_tipo"
              value={expDraft.tipo}
              onChange={(event) =>
                setExpDraft({
                  ...expDraft,
                  tipo: event.target.value as ExperienciaTipo,
                })
              }
              aria-label="Tipo de experiencia"
              className="w-full rounded-xl border border-[#E4E3F1] bg-white px-3 py-2 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
            >
              {Object.entries(TIPO_EXPERIENCIA_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="exp-inicio"
                  className="block text-[11px] font-bold text-[#4A4A68] mb-1"
                >
                  Fecha de inicio
                </label>
                <input
                  id="exp-inicio"
                  name="exp_fecha_inicio"
                  type="date"
                  value={expDraft.fecha_inicio ?? ""}
                  onChange={(event) =>
                    setExpDraft({
                      ...expDraft,
                      fecha_inicio: event.target.value || null,
                    })
                  }
                  className="w-full rounded-xl border border-[#E4E3F1] px-3 py-1.5 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
                />
              </div>
              <div>
                <label
                  htmlFor="exp-fin"
                  className="block text-[11px] font-bold text-[#4A4A68] mb-1"
                >
                  Fecha de fin
                </label>
                <input
                  id="exp-fin"
                  name="exp_fecha_fin"
                  type="date"
                  value={expDraft.fecha_fin ?? ""}
                  onChange={(event) =>
                    setExpDraft({
                      ...expDraft,
                      fecha_fin: event.target.value || null,
                    })
                  }
                  className="w-full rounded-xl border border-[#E4E3F1] px-3 py-1.5 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
                />
              </div>
            </div>

            <textarea
              id="exp-descripcion"
              name="exp_descripcion"
              rows={2}
              value={expDraft.descripcion ?? ""}
              onChange={(event) =>
                setExpDraft({ ...expDraft, descripcion: event.target.value })
              }
              aria-label="Descripción de la experiencia"
              placeholder="Descripción breve de actividades o logros (opcional)"
              className="w-full rounded-xl border border-[#E4E3F1] px-3 py-2 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
            />

            {expError ? (
              <p role="alert" className="text-[12px] font-medium text-[#B42318]">
                {expError}
              </p>
            ) : null}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setExpFormMode("closed")}
                className="min-h-[36px] px-3 rounded-lg border border-[#E4E3F1] text-[13px] font-bold text-[#4A4A68] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingExp}
                className="min-h-[36px] px-4 rounded-lg bg-[#3730A3] text-[13px] font-bold text-white disabled:opacity-60 cursor-pointer"
              >
                {savingExp ? "Guardando…" : "Guardar experiencia"}
              </button>
            </div>
          </form>
        ) : null}
      </section>

      {/* HABILIDADES */}
      <section className="bg-white border border-[#E4E3F1] rounded-2xl p-4">
        <h3 className="text-[13px] font-normal uppercase tracking-wide text-[#4A4A68]">
          HABILIDADES
        </h3>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {habilidades.map((skill) => (
            <span
              key={skill.id}
              className="group inline-flex items-center gap-1 rounded-full bg-[#EEEDFC] px-3 py-1 text-[12px] font-bold text-[#2E2785]"
            >
              <span>
                {skill.nombre}
                {skill.nivel_texto ? ` · ${skill.nivel_texto}` : ""}
              </span>
              <button
                type="button"
                disabled={disabled}
                onClick={() => void onRemoveHabilidad(skill.id)}
                aria-label={`Quitar ${skill.nombre}`}
                className="text-[#4A4A68] hover:text-[#B42318] opacity-70 group-hover:opacity-100 focus:opacity-100 cursor-pointer leading-none"
              >
                ×
              </button>
            </span>
          ))}

          {!addingSkill ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                setSkillError(null);
                setAddingSkill(true);
              }}
              className="inline-flex items-center rounded-full bg-[#EEEDFC] px-3 py-1 text-[12px] font-bold text-[#2E2785] hover:bg-[#DCD9FA] disabled:opacity-50 transition-colors cursor-pointer"
            >
              + Agregar
            </button>
          ) : null}
        </div>

        {habilidades.length === 0 && !addingSkill ? (
          <p className="mt-2 text-[12px] text-[#4A4A68]">
            Agrega habilidades del catálogo o procesa tu CV en PDF.
          </p>
        ) : null}

        {addingSkill ? (
          <form
            onSubmit={handleAssignSkillSubmit}
            className="mt-3 space-y-2 border-t border-[#E4E3F1] pt-3"
          >
            <input
              id="skill-search-input"
              name="skill_search"
              type="text"
              autoFocus
              value={skillQuery}
              onChange={(event) => setSkillQuery(event.target.value)}
              placeholder="Buscar en catálogo (ej. Python, React, SQL)…"
              aria-label="Buscar habilidad en el catálogo"
              className="w-full rounded-xl border border-[#E4E3F1] px-3 py-1.5 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                id="skill-select"
                name="skill_id"
                value={selectedSkillId}
                disabled={loadingSkills || skillResults.length === 0}
                onChange={(event) => setSelectedSkillId(event.target.value)}
                aria-label="Seleccionar habilidad"
                className="w-full rounded-xl border border-[#E4E3F1] bg-white px-3 py-1.5 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
              >
                {loadingSkills ? (
                  <option value="">Buscando…</option>
                ) : skillResults.length === 0 ? (
                  <option value="">Sin coincidencias disponibles</option>
                ) : (
                  skillResults.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nombre} ({item.categoria})
                    </option>
                  ))
                )}
              </select>

              <select
                id="skill-level"
                name="skill_level"
                value={selectedSkillLevel}
                onChange={(event) => setSelectedSkillLevel(event.target.value)}
                aria-label="Nivel de habilidad"
                className="w-full rounded-xl border border-[#E4E3F1] bg-white px-3 py-1.5 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
              >
                <option value="">Nivel (opcional)</option>
                {SKILL_LEVELS.map((lvl) => (
                  <option key={lvl.value} value={String(lvl.value)}>
                    {lvl.label}
                  </option>
                ))}
              </select>
            </div>

            {skillError ? (
              <p role="alert" className="text-[12px] font-medium text-[#B42318]">
                {skillError}
              </p>
            ) : null}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setAddingSkill(false);
                  setSkillQuery("");
                }}
                className="min-h-[34px] px-3 rounded-lg border border-[#E4E3F1] text-[12px] font-bold text-[#4A4A68] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingSkill || !selectedSkillId}
                className="min-h-[34px] px-3 rounded-lg bg-[#3730A3] text-[12px] font-bold text-white disabled:opacity-60 cursor-pointer"
              >
                {savingSkill ? "Guardando…" : "Agregar"}
              </button>
            </div>
          </form>
        ) : null}
      </section>

      {/* IDIOMAS */}
      <section className="bg-white border border-[#E4E3F1] rounded-2xl p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-normal uppercase tracking-wide text-[#4A4A68]">
            IDIOMAS
          </h3>
          {!addingLanguage ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                setLanguageError(null);
                setAddingLanguage(true);
              }}
              className="text-[13px] font-bold text-[#3730A3] hover:underline disabled:opacity-50 cursor-pointer"
            >
              + Agregar
            </button>
          ) : null}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {idiomas.map((lang) => (
            <span
              key={lang.id}
              className="group inline-flex items-center gap-1.5 rounded-full bg-[#EEEDFC] px-3 py-1 text-[12px] font-bold text-[#2E2785]"
            >
              <span>
                {lang.nombre}
                {lang.nivel_texto ? ` · ${lang.nivel_texto}` : ""}
              </span>
              <button
                type="button"
                disabled={disabled}
                onClick={() => void onRemoveHabilidad(lang.id)}
                aria-label={`Quitar idioma ${lang.nombre}`}
                className="text-[#4A4A68] hover:text-[#B42318] opacity-70 group-hover:opacity-100 focus:opacity-100 cursor-pointer leading-none"
              >
                ×
              </button>
            </span>
          ))}
        </div>

        {idiomas.length === 0 && !addingLanguage ? (
          <p className="mt-2 text-[12px] text-[#4A4A68]">
            Aún no agregas idiomas con nivel MCER.
          </p>
        ) : null}

        {addingLanguage ? (
          <form
            onSubmit={handleAssignLanguageSubmit}
            className="mt-3 space-y-2 border-t border-[#E4E3F1] pt-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                id="language-select"
                name="language_id"
                value={selectedLangId}
                disabled={loadingLanguages || languageCatalog.length === 0}
                onChange={(event) => setSelectedLangId(event.target.value)}
                aria-label="Seleccionar idioma"
                className="w-full rounded-xl border border-[#E4E3F1] bg-white px-3 py-1.5 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
              >
                {loadingLanguages ? (
                  <option value="">Cargando idiomas…</option>
                ) : languageCatalog.length === 0 ? (
                  <option value="">No hay más idiomas disponibles</option>
                ) : (
                  languageCatalog.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nombre}
                    </option>
                  ))
                )}
              </select>

              <select
                id="language-level"
                name="language_level"
                value={selectedLangLevel}
                onChange={(event) =>
                  setSelectedLangLevel(Number(event.target.value))
                }
                aria-label="Nivel MCER"
                className="w-full rounded-xl border border-[#E4E3F1] bg-white px-3 py-1.5 text-[13px] text-[#12122B] focus:outline-none focus:border-[#3730A3]"
              >
                {MCER_LEVELS.map((lvl) => (
                  <option key={lvl.value} value={lvl.value}>
                    Nivel {lvl.label}
                  </option>
                ))}
              </select>
            </div>

            {languageError ? (
              <p role="alert" className="text-[12px] font-medium text-[#B42318]">
                {languageError}
              </p>
            ) : null}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddingLanguage(false)}
                className="min-h-[34px] px-3 rounded-lg border border-[#E4E3F1] text-[12px] font-bold text-[#4A4A68] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingLanguage || !selectedLangId}
                className="min-h-[34px] px-3 rounded-lg bg-[#3730A3] text-[12px] font-bold text-white disabled:opacity-60 cursor-pointer"
              >
                {savingLanguage ? "Guardando…" : "Agregar"}
              </button>
            </div>
          </form>
        ) : null}
      </section>
    </div>
  );
}
