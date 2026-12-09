"use client";

import { Award, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { insignia } from "@/components/mis-insignias/data";
import { ProfileBadge } from "@/components/mis-insignias/ProfileBadge";
import { AiAnalysisCard, type CvAnalysisStatus } from "./AiAnalysisCard";
import { AiNoticeBanner } from "./AiNoticeBanner";
import {
  assignHabilidad,
  createEstudio,
  createExperiencia,
  deleteEstudio,
  deleteExperiencia,
  deleteStudentCv,
  downloadStudentCv,
  fetchStudentProfile,
  listStudentCvs,
  patchStudentProfile,
  processCurrentCv,
  removeHabilidad,
  searchCatalogHabilidades,
  updateEstudio,
  updateExperiencia,
  updateVisibility,
  uploadStudentCv,
} from "./api";
import { CvDropzone } from "./CvDropzone";
import { ArrowLeftIcon } from "./icons";
import {
  PrivacySettingsCard,
  type VisibilityToggleSection,
} from "./PrivacySettingsCard";
import { ProfileDataCards } from "./ProfileDataCards";
import {
  type CambiosPerfilPayload,
  type CatalogHabilidad,
  type CvArchivoItem,
  type CvExtraidoResumen,
  EMPTY_PROFILE,
  type EstudioPayload,
  type ExperienciaPayload,
  type ProfileErrorCode,
  type StudentProfile,
} from "./types";

export function MiPerfilView() {
  const [profile, setProfile] = useState<StudentProfile>(EMPTY_PROFILE);
  const [notesDraft, setNotesDraft] = useState("");
  const [cvs, setCvs] = useState<CvArchivoItem[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<{
    code?: ProfileErrorCode;
    message: string;
  } | null>(null);

  const [cvStatus, setCvStatus] = useState<CvAnalysisStatus>("idle");
  const [cvProgress, setCvProgress] = useState<number>(0);
  const [cvSummary, setCvSummary] = useState<CvExtraidoResumen | null>(null);
  const [cvErrorMessage, setCvErrorMessage] = useState<string | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadingCvId, setDownloadingCvId] = useState<string | null>(null);
  const [deletingCvId, setDeletingCvId] = useState<string | null>(null);
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [isSavingVisibility, setIsSavingVisibility] = useState(false);
  const [isConfirmingReview, setIsConfirmingReview] = useState(false);

  const [statusFeedback, setStatusFeedback] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    const [profileRes, cvsRes] = await Promise.all([
      fetchStudentProfile(),
      listStudentCvs(),
    ]);

    if (!profileRes.ok || !profileRes.data) {
      setLoadError({
        code: profileRes.errorCode,
        message: profileRes.message ?? "No se pudo cargar tu perfil.",
      });
      setIsLoading(false);
      return;
    }

    setProfile(profileRes.data);
    setNotesDraft(profileRes.data.resumen ?? "");

    if (cvsRes.ok && cvsRes.data) {
      setCvs(cvsRes.data);
      const current =
        cvsRes.data.find((c) => c.es_actual) ?? cvsRes.data[0] ?? null;
      if (current) {
        setCvProgress(profileRes.data.datos_revisados ? 100 : 0);
        setCvStatus(profileRes.data.datos_revisados ? "completed" : "idle");
      }
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAll]);

  const reloadProfile = useCallback(async (): Promise<boolean> => {
    const res = await fetchStudentProfile();
    if (!res.ok || !res.data) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo refrescar el perfil.",
      });
      return false;
    }
    setProfile(res.data);
    return true;
  }, []);

  const authBlocked =
    loadError?.code === "UNAUTHENTICATED" || loadError?.code === "FORBIDDEN";
  const controlsDisabled = isLoading || Boolean(loadError);

  const currentCv = cvs.find((c) => c.es_actual) ?? cvs[0] ?? null;
  const hasExtractedData =
    profile.estudios.some((e) => e.origen === "extraido_cv") ||
    profile.experiencias.some((e) => e.origen === "extraido_cv") ||
    profile.habilidades.some((h) => h.origen === "extraido_cv") ||
    profile.idiomas.some((i) => i.origen === "extraido_cv");

  const notesDirty = notesDraft !== (profile.resumen ?? "");

  const handleCvProcess = async () => {
    setIsProcessing(true);
    setCvStatus("processing");
    setCvProgress(70);
    setCvErrorMessage(null);
    setStatusFeedback(null);

    const res = await processCurrentCv();
    setIsProcessing(false);

    if (!res.ok || !res.data) {
      setCvStatus("error");
      setCvProgress(100);
      setCvErrorMessage(
        res.message ?? "No se pudo procesar el archivo PDF.",
      );
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo analizar el CV.",
      });
      return;
    }

    setProfile(res.data.perfil);
    setNotesDraft(res.data.perfil.resumen ?? "");
    setCvSummary(res.data.extraido);
    setCvProgress(100);
    setCvStatus("completed");
    setStatusFeedback({
      tone: "ok",
      text: "CV procesado. Revisa y confirma los datos extraídos.",
    });
  };

  const handleCvSelected = async (file: File) => {
    setIsUploading(true);
    setCvStatus("uploading");
    setCvProgress(35);
    setCvSummary(null);
    setCvErrorMessage(null);
    setStatusFeedback(null);

    const uploadRes = await uploadStudentCv(file);
    setIsUploading(false);

    if (!uploadRes.ok || !uploadRes.data) {
      setCvStatus("error");
      setCvProgress(100);
      setCvErrorMessage(uploadRes.message ?? "Error al subir el PDF.");
      setStatusFeedback({
        tone: "error",
        text: uploadRes.message ?? "No se pudo subir tu CV.",
      });
      return;
    }

    const listRes = await listStudentCvs();
    if (listRes.ok && listRes.data) {
      setCvs(listRes.data);
    } else {
      setCvs((prev) => [
        uploadRes.data!,
        ...prev.map((c) => ({ ...c, es_actual: false })),
      ]);
    }

    await handleCvProcess();
  };

  const handleDownloadCv = async (cv: CvArchivoItem) => {
    setDownloadingCvId(cv.id);
    setStatusFeedback(null);
    const res = await downloadStudentCv(cv.id, cv.nombre_original);
    setDownloadingCvId(null);
    if (!res.ok) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo descargar el CV.",
      });
    }
  };

  const handleDeleteCv = async (cv: CvArchivoItem) => {
    setDeletingCvId(cv.id);
    setStatusFeedback(null);
    const res = await deleteStudentCv(cv.id);
    setDeletingCvId(null);
    if (!res.ok) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo eliminar el CV.",
      });
      return;
    }

    const listRes = await listStudentCvs();
    const nextCvs =
      listRes.ok && listRes.data
        ? listRes.data
        : cvs.filter((item) => item.id !== cv.id);
    setCvs(nextCvs);
    if (nextCvs.length === 0) {
      setCvStatus("idle");
      setCvProgress(0);
      setCvSummary(null);
      setCvErrorMessage(null);
    }
    setStatusFeedback({ tone: "ok", text: "CV eliminado." });
  };

  const handleSaveNotes = async () => {
    setIsSavingNotes(true);
    setStatusFeedback(null);
    const res = await patchStudentProfile({
      resumen: notesDraft.trim() || null,
    });
    setIsSavingNotes(false);

    if (!res.ok || !res.data) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudieron guardar tus notas.",
      });
      return;
    }

    setProfile(res.data);
    setNotesDraft(res.data.resumen ?? "");
    setStatusFeedback({ tone: "ok", text: "Perfil guardado correctamente." });
  };

  const handleSaveAcademic = async (
    cambios: CambiosPerfilPayload,
  ): Promise<boolean> => {
    setStatusFeedback(null);
    const res = await patchStudentProfile(cambios);
    if (!res.ok || !res.data) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudieron actualizar los datos académicos.",
      });
      return false;
    }
    setProfile(res.data);
    setStatusFeedback({ tone: "ok", text: "Datos académicos actualizados." });
    return true;
  };

  const handleConfirmReviewed = async () => {
    setIsConfirmingReview(true);
    setStatusFeedback(null);
    const res = await patchStudentProfile({ datos_revisados: true });
    setIsConfirmingReview(false);
    if (!res.ok || !res.data) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo confirmar la revisión.",
      });
      return;
    }
    setProfile(res.data);
    setStatusFeedback({
      tone: "ok",
      text: "Datos confirmados como revisados.",
    });
  };

  const handleCreateEstudio = async (
    payload: EstudioPayload,
  ): Promise<boolean> => {
    const res = await createEstudio(payload);
    if (!res.ok) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo agregar el estudio.",
      });
      return false;
    }
    await reloadProfile();
    setStatusFeedback({ tone: "ok", text: "Estudio agregado." });
    return true;
  };

  const handleUpdateEstudio = async (
    id: string,
    payload: EstudioPayload,
  ): Promise<boolean> => {
    const res = await updateEstudio(id, payload);
    if (!res.ok) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo actualizar el estudio.",
      });
      return false;
    }
    await reloadProfile();
    setStatusFeedback({ tone: "ok", text: "Estudio actualizado." });
    return true;
  };

  const handleDeleteEstudio = async (id: string): Promise<boolean> => {
    const res = await deleteEstudio(id);
    if (!res.ok) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo eliminar el estudio.",
      });
      return false;
    }
    await reloadProfile();
    setStatusFeedback({ tone: "ok", text: "Estudio eliminado." });
    return true;
  };

  const handleCreateExperiencia = async (
    payload: ExperienciaPayload,
  ): Promise<boolean> => {
    const res = await createExperiencia(payload);
    if (!res.ok) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo agregar la experiencia.",
      });
      return false;
    }
    await reloadProfile();
    setStatusFeedback({ tone: "ok", text: "Experiencia agregada." });
    return true;
  };

  const handleUpdateExperiencia = async (
    id: string,
    payload: ExperienciaPayload,
  ): Promise<boolean> => {
    const res = await updateExperiencia(id, payload);
    if (!res.ok) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo actualizar la experiencia.",
      });
      return false;
    }
    await reloadProfile();
    setStatusFeedback({ tone: "ok", text: "Experiencia actualizada." });
    return true;
  };

  const handleDeleteExperiencia = async (id: string): Promise<boolean> => {
    const res = await deleteExperiencia(id);
    if (!res.ok) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo eliminar la experiencia.",
      });
      return false;
    }
    await reloadProfile();
    setStatusFeedback({ tone: "ok", text: "Experiencia eliminada." });
    return true;
  };

  const handleSearchCatalog = useCallback(
    async (
      q: string,
      categoria?: CatalogHabilidad["categoria"],
      limite = 25,
    ): Promise<CatalogHabilidad[]> => {
      const res = await searchCatalogHabilidades(q, categoria, limite);
      return res.ok && res.data ? res.data : [];
    },
    [],
  );

  const handleAssignHabilidad = async (
    habilidadId: string,
    payload: { nivel?: number | null; evidencia?: string | null },
  ): Promise<boolean> => {
    const res = await assignHabilidad(habilidadId, payload);
    if (!res.ok) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo guardar la habilidad.",
      });
      return false;
    }
    await reloadProfile();
    setStatusFeedback({ tone: "ok", text: "Perfil actualizado." });
    return true;
  };

  const handleRemoveHabilidad = async (
    habilidadId: string,
  ): Promise<boolean> => {
    const res = await removeHabilidad(habilidadId);
    if (!res.ok) {
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo quitar la habilidad.",
      });
      return false;
    }
    await reloadProfile();
    setStatusFeedback({ tone: "ok", text: "Elemento quitado del perfil." });
    return true;
  };

  const handleTogglePrivacy = async (section: VisibilityToggleSection) => {
    const current = profile.visibilidad;
    const nextValue =
      section === "estudios"
        ? !(current.estudios && current.datos_academicos)
        : !current[section];

    const nextVisibility =
      section === "estudios"
        ? {
            ...current,
            estudios: nextValue,
            datos_academicos: nextValue,
          }
        : {
            ...current,
            [section]: nextValue,
          };

    setProfile((prev) => ({ ...prev, visibilidad: nextVisibility }));
    setIsSavingVisibility(true);
    setStatusFeedback(null);

    const res = await updateVisibility(nextVisibility);
    setIsSavingVisibility(false);

    if (!res.ok || !res.data) {
      setProfile((prev) => ({ ...prev, visibilidad: current }));
      setStatusFeedback({
        tone: "error",
        text: res.message ?? "No se pudo actualizar la privacidad.",
      });
      return;
    }

    setProfile((prev) => ({ ...prev, visibilidad: res.data! }));
    setStatusFeedback({ tone: "ok", text: "Privacidad actualizada." });
  };

  return (
    <div className="text-[#12122B]">
      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-[1040px] px-4 py-4 lg:px-7 lg:py-6">
          {/* Mobile Header (< lg) */}
          <header className="lg:hidden mb-3.5">
            <div className="flex items-center gap-3 min-h-[44px]">
              <Link
                href="/vacantes"
                aria-label="Volver a vacantes"
                className="inline-flex items-center justify-center h-10 w-10 -ml-2 rounded-xl text-[#12122B] hover:bg-[#EEEDFC]"
              >
                <ArrowLeftIcon />
              </Link>
              <h1
                className="text-[18px] font-bold text-[#12122B]"
                style={{
                  fontFamily: "var(--font-talented-grotesk), sans-serif",
                }}
              >
                Tu perfil
              </h1>
            </div>

            <div className="mt-2 bg-white border border-[#E4E3F1] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="rounded-full bg-[#EEEDFC] px-2.5 py-1 text-[12px] font-bold text-[#2E2785] whitespace-nowrap">
                  Paso 2 de 9
                </span>
                <span className="text-[13px] text-[#4A4A68] truncate">
                  Perfil y CV
                </span>
              </div>
              <div className="w-[72px] h-2 rounded-full bg-[#EEEDFC] overflow-hidden shrink-0">
                <div
                  className="h-full bg-[#3730A3] rounded-full"
                  style={{ width: "22%" }}
                />
              </div>
            </div>
          </header>

          {/* Desktop Header (>= lg) */}
          <header className="hidden lg:flex items-center justify-between gap-4 mb-5">
            <div>
              <h1
                className="text-[28px] font-bold text-[#12122B]"
                style={{
                  fontFamily: "var(--font-talented-grotesk), sans-serif",
                }}
              >
                Perfil y CV
              </h1>
              {profile.nombre ? (
                <p className="text-[13px] text-[#4A4A68]">
                  {profile.nombre}
                  {profile.correo ? ` · ${profile.correo}` : ""}
                </p>
              ) : null}
            </div>

            <div className="flex items-center gap-3">
              {statusFeedback ? (
                <span
                  role={statusFeedback.tone === "error" ? "alert" : "status"}
                  className={`text-[13px] font-medium ${
                    statusFeedback.tone === "error"
                      ? "text-[#B42318]"
                      : "text-[#15803D]"
                  }`}
                >
                  {statusFeedback.text}
                </span>
              ) : null}
              {notesDirty ? (
                <button
                  type="button"
                  disabled={controlsDisabled || isSavingNotes}
                  onClick={() => void handleSaveNotes()}
                  className="min-h-[44px] px-5 rounded-xl bg-[#3730A3] text-white text-[14px] font-bold hover:bg-[#2E2785] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isSavingNotes ? "Guardando…" : "Guardar cambios"}
                </button>
              ) : null}
            </div>
          </header>

          {/* Banners de estado (carga / sesión / red) */}
          {isLoading ? (
            <div
              role="status"
              className="mb-4 rounded-2xl border border-[#E4E3F1] bg-white px-4 py-3 text-[14px] text-[#4A4A68]"
            >
              Cargando tu perfil desde el servidor…
            </div>
          ) : null}

          {loadError ? (
            <div
              role="alert"
              className="mb-4 rounded-2xl border border-[#3730A3] bg-white p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div>
                <p className="text-[14px] font-bold text-[#12122B]">
                  {authBlocked
                    ? "Sesión de estudiante requerida"
                    : "No se pudo conectar con el backend"}
                </p>
                <p className="text-[13px] text-[#4A4A68] mt-0.5">
                  {loadError.message}
                </p>
              </div>
              {authBlocked ? (
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center min-h-[42px] px-4 rounded-xl bg-[#3730A3] text-white text-[14px] font-bold hover:bg-[#2E2785] shrink-0"
                >
                  Ir a iniciar sesión
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => void loadAll()}
                  className="inline-flex items-center justify-center min-h-[42px] px-4 rounded-xl border border-[#3730A3] bg-white text-[#3730A3] text-[14px] font-bold hover:bg-[#EEEDFC] shrink-0 cursor-pointer"
                >
                  Reintentar
                </button>
              )}
            </div>
          ) : null}

          {statusFeedback ? (
            <p
              role={statusFeedback.tone === "error" ? "alert" : "status"}
              className={`lg:hidden mb-3 text-[13px] font-medium ${
                statusFeedback.tone === "error"
                  ? "text-[#B42318]"
                  : "text-[#15803D]"
              }`}
            >
              {statusFeedback.text}
            </p>
          ) : null}

          {/* Main Responsive Grid */}
          <div className="flex flex-col gap-3.5 lg:grid lg:grid-cols-2 lg:gap-x-5 lg:gap-y-4 lg:items-start">
            <div className="lg:col-start-1 lg:row-start-1">
              <CvDropzone
                cvs={cvs}
                isUploading={isUploading}
                isProcessing={isProcessing}
                downloadingCvId={downloadingCvId}
                deletingCvId={deletingCvId}
                disabled={controlsDisabled}
                onFileSelected={(file) => void handleCvSelected(file)}
                onDownloadCv={(cv) => void handleDownloadCv(cv)}
                onProcessCv={() => void handleCvProcess()}
                onDeleteCv={(cv) => void handleDeleteCv(cv)}
              />
            </div>

            <div className="lg:col-start-1 lg:row-start-2">
              <AiAnalysisCard
                status={cvStatus}
                progress={cvProgress}
                fileName={currentCv?.nombre_original}
                extractedSummary={cvSummary}
                errorMessage={cvErrorMessage}
              />
            </div>

            <div className="lg:col-start-1 lg:row-start-3">
              <AiNoticeBanner
                hasExtractedData={hasExtractedData}
                datosRevisados={profile.datos_revisados}
                isConfirmingReview={isConfirmingReview}
                disabled={controlsDisabled}
                onConfirmReviewed={handleConfirmReviewed}
              />
            </div>

            <div className="lg:col-start-2 lg:row-start-1 lg:row-span-4">
              <h2
                className="lg:hidden text-[18.72px] font-bold text-[#12122B] mb-2.5 mt-1"
                style={{
                  fontFamily: "var(--font-talented-grotesk), sans-serif",
                }}
              >
                Revisa tus datos
              </h2>
              <ProfileDataCards
                academic={{
                  institucion: profile.institucion,
                  carrera: profile.carrera,
                  semestre: profile.semestre,
                  es_egresado: profile.es_egresado,
                }}
                estudios={profile.estudios}
                experiencias={profile.experiencias}
                habilidades={profile.habilidades}
                idiomas={profile.idiomas}
                disabled={controlsDisabled}
                onSaveAcademic={handleSaveAcademic}
                onCreateEstudio={handleCreateEstudio}
                onUpdateEstudio={handleUpdateEstudio}
                onDeleteEstudio={handleDeleteEstudio}
                onCreateExperiencia={handleCreateExperiencia}
                onUpdateExperiencia={handleUpdateExperiencia}
                onDeleteExperiencia={handleDeleteExperiencia}
                onSearchCatalog={handleSearchCatalog}
                onAssignHabilidad={handleAssignHabilidad}
                onRemoveHabilidad={handleRemoveHabilidad}
              />
            </div>

            <div className="lg:col-start-1 lg:row-start-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="profile-notes"
                  className="block text-[13px] font-bold text-[#12122B]"
                >
                  Notas: proyectos o intereses
                </label>
                {notesDirty ? (
                  <button
                    type="button"
                    disabled={controlsDisabled || isSavingNotes}
                    onClick={() => void handleSaveNotes()}
                    className="hidden lg:inline-block text-[12px] font-bold text-[#3730A3] hover:underline disabled:opacity-60 cursor-pointer"
                  >
                    {isSavingNotes ? "Guardando…" : "Guardar notas"}
                  </button>
                ) : null}
              </div>
              <textarea
                id="profile-notes"
                name="resumen"
                rows={3}
                disabled={controlsDisabled}
                value={notesDraft}
                onChange={(event) => {
                  setNotesDraft(event.target.value);
                  setStatusFeedback(null);
                }}
                placeholder="Ej. Hackatón 2025, interés en datos"
                className="w-full min-h-[84px] rounded-2xl border border-[#E4E3F1] bg-white px-3.5 py-2.5 text-[15px] text-[#12122B] placeholder:text-[#6B6A8A] disabled:bg-[#F7F6FC] focus:outline-none focus:border-[#3730A3] resize-y"
              />
            </div>

            <div className="lg:col-span-2 lg:row-start-5 mt-1">
              <PrivacySettingsCard
                visibilidad={profile.visibilidad}
                disabled={controlsDisabled}
                isSaving={isSavingVisibility}
                onToggle={(section) => void handleTogglePrivacy(section)}
              />
            </div>
          </div>

          <div className="mt-4 empty:hidden">
            {profile.insignias.length > 0 ? (
              <section
                id="insignias"
                aria-labelledby="insignias-heading"
                className="rounded-2xl border border-[#E4E3F1] bg-white p-4"
              >
                <h2 id="insignias-heading" className="mb-3 text-lg font-bold">
                  Insignias
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {profile.insignias.map((item) => (
                    <Link
                      key={item.id}
                      href="/mis-insignias"
                      className="flex items-center gap-3 rounded-xl border border-[#E4E3F1] p-3 text-sm hover:bg-[#F7F6FC]"
                    >
                      <Award
                        size={24}
                        aria-hidden="true"
                        className="shrink-0 text-[#3730A3]"
                      />
                      <span className="min-w-0 flex-1">
                        <strong className="block truncate">
                          {item.curso_titulo ||
                            item.habilidad_nombre ||
                            "Insignia acreditada"}
                        </strong>
                        <span className="text-[#4A4A68]">
                          {item.habilidad_nombre
                            ? `${item.habilidad_nombre}`
                            : "Ver insignia"}
                          {typeof item.resultado === "number"
                            ? ` · ${item.resultado} %`
                            : ""}
                        </span>
                      </span>
                      <ChevronRight
                        size={16}
                        aria-hidden="true"
                        className="shrink-0"
                      />
                    </Link>
                  ))}
                </div>
              </section>
            ) : (
              <ProfileBadge insignia={insignia} />
            )}
          </div>

          {/* Mobile Save Footer (< lg) */}
          <div className="lg:hidden mt-4 pb-6">
            <button
              type="button"
              disabled={controlsDisabled || isSavingNotes}
              onClick={() => void handleSaveNotes()}
              className="w-full min-h-[46px] rounded-xl bg-[#3730A3] text-white text-[15px] font-bold hover:bg-[#2E2785] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isSavingNotes ? "Guardando…" : "Guardar perfil"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
