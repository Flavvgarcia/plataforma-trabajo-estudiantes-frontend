"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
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
import { EncabezadoPerfil, type SeccionPerfil } from "./EncabezadoPerfil";
import { SeccionHabilidades } from "./Habilidades";
import { PanelCv, type EstadoCv } from "./PanelCv";
import { SeccionPrivacidad, SeccionResumen, type SeccionVisible } from "./Resumen";
import { SeccionEstudios, SeccionExperiencia } from "./Trayectoria";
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
import { Aviso } from "./ui";

export function MiPerfilView() {
  const [profile, setProfile] = useState<StudentProfile>(EMPTY_PROFILE);
  const [seccion, setSeccion] = useState<SeccionPerfil>("resumen");
  const [cvs, setCvs] = useState<CvArchivoItem[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<{
    code?: ProfileErrorCode;
    message: string;
  } | null>(null);

  const [cvStatus, setCvStatus] = useState<EstadoCv>("idle");
  const [cvSummary, setCvSummary] = useState<CvExtraidoResumen | null>(null);
  const [cvErrorMessage, setCvErrorMessage] = useState<string | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadingCvId, setDownloadingCvId] = useState<string | null>(null);
  const [deletingCvId, setDeletingCvId] = useState<string | null>(null);
  const [isSavingVisibility, setIsSavingVisibility] = useState(false);
  const [isConfirmingReview, setIsConfirmingReview] = useState(false);

  const [aviso, setAviso] = useState<{ tono: "ok" | "error"; texto: string } | null>(null);
  const setStatusFeedback = useCallback(
    (v: { tone: "ok" | "error"; text: string } | null) => setAviso(v ? { tono: v.tone, texto: v.text } : null),
    [],
  );
  const cerrarAviso = useCallback(() => setAviso(null), []);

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

    if (cvsRes.ok && cvsRes.data) {
      setCvs(cvsRes.data);
      const current =
        cvsRes.data.find((c) => c.es_actual) ?? cvsRes.data[0] ?? null;
      if (current) setCvStatus("idle");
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
  }, [setStatusFeedback]);

  const authBlocked =
    loadError?.code === "UNAUTHENTICATED" || loadError?.code === "FORBIDDEN";
  const controlsDisabled = isLoading || Boolean(loadError);

  const hasExtractedData =
    profile.estudios.some((e) => e.origen === "extraido_cv") ||
    profile.experiencias.some((e) => e.origen === "extraido_cv") ||
    profile.habilidades.some((h) => h.origen === "extraido_cv") ||
    profile.idiomas.some((i) => i.origen === "extraido_cv");

  const handleCvProcess = async () => {
    setIsProcessing(true);
    setCvStatus("processing");
    setCvErrorMessage(null);
    setStatusFeedback(null);

    const res = await processCurrentCv();
    setIsProcessing(false);

    if (!res.ok || !res.data) {
      setCvStatus("error");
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
    setCvSummary(res.data.extraido);
    setCvStatus("completed");
    setStatusFeedback({
      tone: "ok",
      text: "CV procesado. Revisa y confirma los datos extraídos.",
    });
  };

  const handleCvSelected = async (file: File) => {
    setIsUploading(true);
    setCvStatus("uploading");
    setCvSummary(null);
    setCvErrorMessage(null);
    setStatusFeedback(null);

    const uploadRes = await uploadStudentCv(file);
    setIsUploading(false);

    if (!uploadRes.ok || !uploadRes.data) {
      setCvStatus("error");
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

  const handleDeleteCv = async (cv: CvArchivoItem): Promise<void> => {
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
      setCvSummary(null);
      setCvErrorMessage(null);
    }
    setStatusFeedback({ tone: "ok", text: "CV eliminado." });
  };

  const handleSaveResumen = async (texto: string | null): Promise<boolean> => {
    const res = await patchStudentProfile({ resumen: texto });
    if (!res.ok || !res.data) {
      setStatusFeedback({ tone: "error", text: res.message ?? "No se pudo guardar." });
      return false;
    }
    setProfile(res.data);
    setStatusFeedback({ tone: "ok", text: "«Sobre mí» guardado." });
    return true;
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

  const handleTogglePrivacy = async (section: SeccionVisible) => {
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

  const pestanas: { id: SeccionPerfil; titulo: string; n?: number }[] = [
    { id: "resumen", titulo: "Resumen" },
    { id: "experiencia", titulo: "Experiencia", n: profile.experiencias.length },
    { id: "estudios", titulo: "Estudios", n: profile.estudios.length },
    { id: "habilidades", titulo: "Habilidades e idiomas", n: profile.habilidades.length + profile.idiomas.length },
    { id: "privacidad", titulo: "Privacidad" },
  ];

  const ir = (s: SeccionPerfil) => {
    setSeccion(s);
    document.getElementById("perfil-pestanas")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="text-tinta">
      <div className="mx-auto w-full max-w-[960px] py-2 lg:py-4">
        {isLoading ? (
          <div aria-busy="true" className="space-y-4">
            <span className="sr-only" role="status">Cargando tu perfil…</span>
            <div aria-hidden="true" className="rounded-3xl border border-linea bg-white p-5 lg:p-6">
              <div className="flex items-start gap-4">
                <div className="esqueleto h-14 w-14 rounded-2xl lg:h-16 lg:w-16" />
                <div className="flex-1">
                  <div className="esqueleto h-6 w-48 rounded-lg" />
                  <div className="esqueleto mt-2.5 h-3.5 w-56 rounded-full" />
                  <div className="esqueleto mt-2 h-3 w-40 rounded-full" />
                </div>
              </div>
              <div className="esqueleto mt-5 h-2 w-full rounded-full" />
            </div>
            <div aria-hidden="true" className="flex items-center gap-3 rounded-3xl border border-linea bg-white p-4 lg:p-5">
              <div className="esqueleto h-11 w-11 rounded-xl" />
              <div className="flex-1">
                <div className="esqueleto h-4 w-44 rounded-full" />
                <div className="esqueleto mt-2 h-3 w-32 rounded-full" />
              </div>
              <div className="esqueleto h-10 w-28 rounded-xl" />
            </div>
            <div aria-hidden="true" className="flex gap-4 border-b border-linea pb-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="esqueleto h-4 w-20 rounded-full" />
              ))}
            </div>
            <div aria-hidden="true" className="rounded-3xl border border-linea bg-white p-5">
              <div className="esqueleto h-4 w-24 rounded-full" />
              <div className="esqueleto mt-3 h-3.5 w-full rounded-full" />
              <div className="esqueleto mt-2 h-3.5 w-4/5 rounded-full" />
            </div>
          </div>
        ) : loadError ? (
          <div role="alert" className="flex flex-col gap-3 rounded-3xl border border-linea bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[15px] font-bold">{authBlocked ? "Inicia sesión como estudiante" : "No pudimos cargar tu perfil"}</p>
              <p className="mt-0.5 text-[13px] text-pizarra">{loadError.message}</p>
            </div>
            {authBlocked ? (
              <Link href="/login" className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-xl bg-marca px-4 text-[14px] font-bold text-white hover:bg-marca-oscuro">Iniciar sesión</Link>
            ) : (
              <button type="button" onClick={() => void loadAll()} className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-xl border border-marca px-4 text-[14px] font-bold text-marca hover:bg-tinte cursor-pointer">Reintentar</button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <EncabezadoPerfil perfil={profile} tieneCv={cvs.length > 0} disabled={controlsDisabled} onGuardarAcademicos={handleSaveAcademic} onIr={ir} />

            <PanelCv
              cvs={cvs}
              estado={cvStatus}
              resumenExtraido={cvSummary}
              errorAnalisis={cvErrorMessage}
              hayDatosDelCv={hasExtractedData}
              datosRevisados={profile.datos_revisados}
              confirmando={isConfirmingReview}
              descargandoId={downloadingCvId}
              borrandoId={deletingCvId}
              disabled={controlsDisabled || isUploading || isProcessing}
              onSubir={(f) => void handleCvSelected(f)}
              onAnalizar={() => void handleCvProcess()}
              onDescargar={(cv) => void handleDownloadCv(cv)}
              onBorrar={handleDeleteCv}
              onConfirmarRevision={() => void handleConfirmReviewed()}
            />

            <nav id="perfil-pestanas" aria-label="Secciones del perfil" className="sticky top-[63px] z-20 -mx-4 lg:top-0 scroll-mt-2 bg-fondo/95 px-4 pt-2 backdrop-blur lg:mx-0 lg:px-0">
              <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-linea [scrollbar-width:none]">
                {pestanas.map((p) => {
                  const activa = seccion === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      id={`tab-${p.id}`}
                      aria-selected={activa}
                      aria-controls="perfil-panel"
                      onClick={() => setSeccion(p.id)}
                      className={`relative shrink-0 whitespace-nowrap px-3.5 pb-3 pt-2 text-[14px] font-bold transition-colors cursor-pointer ${activa ? "text-marca" : "text-pizarra hover:text-tinta"}`}
                    >
                      {p.titulo}
                      {typeof p.n === "number" ? (
                        <span className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[11px] ${activa ? "bg-marca text-white" : "bg-tinte text-pizarra"}`}>{p.n}</span>
                      ) : null}
                      {activa ? <span aria-hidden="true" className="absolute inset-x-2 -bottom-px h-[3px] rounded-full bg-marca" /> : null}
                    </button>
                  );
                })}
              </div>
            </nav>

            <div id="perfil-panel" role="tabpanel" aria-labelledby={`tab-${seccion}`} className="pb-10 pt-1">
              {seccion === "resumen" ? (
                <SeccionResumen perfil={profile} disabled={controlsDisabled} onGuardarResumen={handleSaveResumen} onIr={ir} />
              ) : seccion === "experiencia" ? (
                <SeccionExperiencia items={profile.experiencias} disabled={controlsDisabled} onCrear={handleCreateExperiencia} onEditar={handleUpdateExperiencia} onBorrar={handleDeleteExperiencia} />
              ) : seccion === "estudios" ? (
                <SeccionEstudios items={profile.estudios} disabled={controlsDisabled} onCrear={handleCreateEstudio} onEditar={handleUpdateEstudio} onBorrar={handleDeleteEstudio} />
              ) : seccion === "habilidades" ? (
                <SeccionHabilidades habilidades={profile.habilidades} idiomas={profile.idiomas} disabled={controlsDisabled} onBuscar={handleSearchCatalog} onAsignar={handleAssignHabilidad} onQuitar={handleRemoveHabilidad} />
              ) : (
                <SeccionPrivacidad visibilidad={profile.visibilidad} disabled={controlsDisabled} guardando={isSavingVisibility} onCambiar={(s) => void handleTogglePrivacy(s)} />
              )}
            </div>
          </div>
        )}
      </div>
      <Aviso aviso={aviso} onCerrar={cerrarAviso} />
    </div>
  );
}
