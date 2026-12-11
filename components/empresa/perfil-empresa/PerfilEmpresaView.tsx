"use client";

import { AlertCircle, CheckCircle2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button, Card } from "@/components/ui";
import { CompanyAvatar } from "./CompanyAvatar";
import { EMPTY_COMPANY_PROFILE } from "./constantes";
import {
  deleteCompanyLogo,
  fetchCompanyProfile,
  saveCompanyProfile,
  uploadCompanyLogo,
} from "./perfilEmpresaService";
import { StudentPreviewCard } from "./StudentPreviewCard";
import type {
  CompanyProfile,
  CompanyProfileErrorCode,
  CompanyProfileFormValues,
} from "./types";

const FIELD_INPUT_CLASS =
  "h-[48px] w-full rounded-[10px] border border-[#6B6A8A] bg-white px-[14px] text-[15px] leading-[1.4] text-tinta placeholder:text-[#6B6A8A] transition-[border-color,box-shadow,background-color] duration-150 focus-visible:border-marca focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-marca/20 user-invalid:border-[#B42318] user-invalid:bg-[#FEF3F2] user-invalid:focus-visible:border-[#B42318] user-invalid:focus-visible:ring-[#B42318]/20 disabled:cursor-not-allowed disabled:bg-fondo disabled:text-[#6B6A8A]";

const FIELD_TEXTAREA_CLASS =
  "w-full h-auto min-h-[100px] max-h-[260px] [field-sizing:content] resize-y rounded-[10px] border border-[#6B6A8A] bg-white px-[14px] py-3 text-[15px] leading-[1.45] text-tinta placeholder:text-[#6B6A8A] transition-[border-color,box-shadow,background-color] duration-150 focus-visible:border-marca focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-marca/20 user-invalid:border-[#B42318] user-invalid:bg-[#FEF3F2] disabled:cursor-not-allowed disabled:bg-fondo disabled:text-[#6B6A8A]";

const FIELD_ERROR_CLASS =
  "mt-1.5 hidden items-start gap-1.5 text-[13px] leading-[1.35] text-[#B42318] group-has-[input:user-invalid]:flex group-has-[select:user-invalid]:flex group-has-[textarea:user-invalid]:flex";

const SECTOR_OPTIONS = [
  { value: "tecnologia", label: "Tecnología" },
  { value: "manufactura", label: "Manufactura" },
  { value: "servicios", label: "Servicios" },
  { value: "comercio", label: "Comercio" },
  { value: "salud", label: "Salud" },
  { value: "educacion", label: "Educación" },
  { value: "gobierno", label: "Gobierno" },
  { value: "construccion", label: "Construcción" },
  { value: "agroindustria", label: "Agroindustria" },
  { value: "energia", label: "Energía" },
  { value: "finanzas", label: "Finanzas" },
  { value: "otro", label: "Otro" },
] as const;

const COMPANY_SIZE_OPTIONS = [
  { value: "micro", label: "Micro (1–10 personas)" },
  { value: "pequena", label: "Pequeña (11–50 personas)" },
  { value: "mediana", label: "Mediana (51–250 personas)" },
  { value: "grande", label: "Grande (más de 250 personas)" },
] as const;

function toFormValues(profile: CompanyProfile): CompanyProfileFormValues {
  return {
    name: profile.name,
    sector: profile.sector,
    size: profile.size,
    city: profile.city,
    website: profile.website,
    description: profile.description,
    logoUrl: profile.logoUrl,
  };
}

export function PerfilEmpresaView() {
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const announcerRef = useRef<HTMLDivElement>(null);

  const [savedProfile, setSavedProfile] = useState<CompanyProfile>(
    EMPTY_COMPANY_PROFILE,
  );
  const [form, setForm] = useState<CompanyProfileFormValues>(() =>
    toFormValues(EMPTY_COMPANY_PROFILE),
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<{
    message: string;
    code?: CompanyProfileErrorCode;
  } | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [isUpdatingLogo, setIsUpdatingLogo] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchCompanyProfile().then((result) => {
      if (!active) return;

      if (result.ok) {
        setSavedProfile(result.profile);
        setForm(toFormValues(result.profile));
        setLoadError(null);
      } else {
        setLoadError({
          message:
            result.message ?? "No se pudo cargar el perfil de la empresa.",
          code: result.errorCode,
        });
      }
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const formEl = formRef.current;
    if (!formEl) return;

    const linkError = (
      el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
      shown: boolean,
    ) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute("aria-describedby") ?? "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length > 0) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };

    const syncControl = (target: EventTarget | null) => {
      if (
        !(
          target instanceof HTMLInputElement ||
          target instanceof HTMLSelectElement ||
          target instanceof HTMLTextAreaElement
        )
      ) {
        return;
      }
      const isInvalid =
        typeof CSS !== "undefined" && CSS.supports("selector(:user-invalid)")
          ? target.matches(":user-invalid")
          : !target.validity.valid;
      target.setAttribute("aria-invalid", isInvalid ? "true" : "false");
      linkError(target, isInvalid);
    };

    formEl
      .querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >("input, select, textarea")
      .forEach((el) => {
        el.setAttribute("aria-invalid", "false");
        linkError(el, false);
      });

    const onBlur = (e: FocusEvent) => syncControl(e.target);
    const onInput = (e: Event) => syncControl(e.target);
    const onInvalid = (e: Event) => syncControl(e.target);

    formEl.addEventListener("blur", onBlur, true);
    formEl.addEventListener("input", onInput);
    formEl.addEventListener("invalid", onInvalid, true);

    return () => {
      formEl.removeEventListener("blur", onBlur, true);
      formEl.removeEventListener("input", onInput);
      formEl.removeEventListener("invalid", onInvalid, true);
    };
  }, []);

  const authBlocked =
    loadError?.code === "UNAUTHENTICATED" || loadError?.code === "FORBIDDEN";
  const controlsDisabled = isLoading || authBlocked || isSaving;

  const updateField = <K extends keyof CompanyProfileFormValues>(
    key: K,
    value: CompanyProfileFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (statusMessage) setStatusMessage(null);
  };

  const handleLogoSelected = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setLogoError(null);
    setStatusMessage(null);
    setIsUpdatingLogo(true);
    try {
      const result = await uploadCompanyLogo(file);
      if (!result.ok || !result.logoUrl) {
        setLogoError(result.error ?? "No se pudo actualizar el logo.");
        return;
      }

      setSavedProfile((prev) => ({ ...prev, logoUrl: result.logoUrl ?? null }));
      setForm((prev) => ({ ...prev, logoUrl: result.logoUrl ?? null }));
      const message = "Logo actualizado correctamente.";
      setStatusMessage({ tone: "ok", text: message });
      if (announcerRef.current) announcerRef.current.textContent = message;
    } finally {
      setIsUpdatingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    setLogoError(null);
    setStatusMessage(null);
    setIsUpdatingLogo(true);
    try {
      const result = await deleteCompanyLogo();
      if (!result.ok) {
        setLogoError(result.error ?? "No se pudo quitar el logo.");
        return;
      }

      setSavedProfile((prev) => ({
        ...(result.profile ?? prev),
        logoUrl: null,
      }));
      setForm((prev) => ({ ...prev, logoUrl: null }));
      const message = "Logo eliminado correctamente.";
      setStatusMessage({ tone: "ok", text: message });
      if (announcerRef.current) announcerRef.current.textContent = message;
    } finally {
      setIsUpdatingLogo(false);
    }
  };

  const handleCancel = () => {
    setForm(toFormValues(savedProfile));
    setLogoError(null);
    setStatusMessage(null);
    formRef.current
      ?.querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >("input, select, textarea")
      .forEach((el) => {
        el.setAttribute("aria-invalid", "false");
      });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    if (!formEl.checkValidity()) {
      const firstInvalid = formEl.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);
    try {
      const result = await saveCompanyProfile(savedProfile, form);
      if (result.ok) {
        setSavedProfile(result.profile);
        setForm(toFormValues(result.profile));
        setLoadError(null);
        const message = result.message ?? "Cambios guardados correctamente.";
        setStatusMessage({ tone: "ok", text: message });
        if (announcerRef.current) {
          announcerRef.current.textContent = message;
        }
      } else {
        setStatusMessage({
          tone: "error",
          text: result.message ?? "No se pudieron guardar los cambios.",
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const sectorLabel =
    SECTOR_OPTIONS.find((item) => item.value === form.sector)?.label ??
    form.sector;

  return (
    <div className="mx-auto w-full max-w-[1000px]">
      <header className="mb-5">
        <h1 className="text-[24px] leading-[1.2] font-bold tracking-tight text-tinta sm:text-[28px]">
          Perfil de empresa
        </h1>
        <p className="mt-1 text-[13px] leading-[1.4] text-pizarra">
          Esta información la ven los estudiantes
        </p>
      </header>

      {isLoading ? (
        <div aria-busy="true" className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_338px] lg:items-start">
          <span className="sr-only" role="status">Cargando perfil de la empresa…</span>
          <div aria-hidden="true" className="rounded-2xl border border-linea bg-white p-5 sm:p-6">
            <div className="flex items-center gap-4">
              <div className="esqueleto size-16 rounded-2xl" />
              <div className="flex-1">
                <div className="esqueleto h-4 w-36 rounded-full" />
                <div className="esqueleto mt-2 h-3 w-28 rounded-full" />
                <div className="esqueleto mt-3 h-9 w-32 rounded-lg" />
              </div>
            </div>
            {[0, 1, 2].map((i) => (
              <div key={i} className="mt-5 grid grid-cols-2 gap-3">
                <div>
                  <div className="esqueleto h-3 w-20 rounded-full" />
                  <div className="esqueleto mt-2 h-11 w-full rounded-xl" />
                </div>
                <div>
                  <div className="esqueleto h-3 w-20 rounded-full" />
                  <div className="esqueleto mt-2 h-11 w-full rounded-xl" />
                </div>
              </div>
            ))}
            <div className="esqueleto mt-5 h-24 w-full rounded-xl" />
          </div>
          <div aria-hidden="true" className="space-y-4">
            <div className="esqueleto h-40 w-full rounded-2xl" />
            <div className="esqueleto h-24 w-full rounded-2xl" />
          </div>
        </div>
      ) : null}

      {loadError ? (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-[10px] border border-[#B42318] bg-[#FEF3F2] px-4 py-3 text-[13px] leading-[1.45] text-[#7A271A]"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-[#B42318]"
          />
          <div>
            <p className="font-medium">{loadError.message}</p>
            {authBlocked ? (
              <p className="mt-1">
                <Link
                  href="/login"
                  className="font-bold text-marca underline"
                >
                  Ir a iniciar sesión como empresa
                </Link>
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className={`grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_338px] lg:items-start ${isLoading ? "hidden" : ""}`}>
        <Card className="!gap-5 !p-5 sm:!p-6">
          <div className="flex flex-wrap items-center gap-4">
            <CompanyAvatar
              name={form.name}
              logoUrl={form.logoUrl}
              size="lg"
            />

            <div className="min-w-0 flex-1">
              <p className="text-[16px] leading-[1.3] font-bold text-tinta">
                Logo de la empresa
              </p>
              <p className="mt-0.5 text-[13px] leading-[1.35] text-pizarra">
                PNG, JPG o WebP · máx. 1 MB
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoSelected}
                  disabled={controlsDisabled || isUpdatingLogo}
                  className="sr-only"
                  aria-label="Seleccionar logo de la empresa en formato PNG o JPG"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={controlsDisabled || isUpdatingLogo}
                  onClick={() => fileInputRef.current?.click()}
                  className="!min-h-[38px] !rounded-[10px] !px-3.5"
                >
                  {isUpdatingLogo ? "Actualizando..." : "Cambiar logo"}
                </Button>

                {form.logoUrl ? (
                  <button
                    type="button"
                    disabled={controlsDisabled || isUpdatingLogo}
                    onClick={handleRemoveLogo}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-[10px] px-2.5 text-[13px] font-semibold text-[#B42318] transition-colors hover:bg-[#FEF3F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B42318] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                    Quitar
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          {logoError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[10px] border border-[#B42318] bg-[#FEF3F2] px-3 py-2.5 text-[13px] leading-[1.4] text-[#7A271A]"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B42318]"
              />
              <span>{logoError}</span>
            </div>
          ) : null}

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="flex flex-col gap-4"
          >
            <div className="group flex flex-col">
              <label
                htmlFor="company-name"
                className="mb-1.5 text-[13px] leading-[1.35] font-bold text-tinta"
              >
                Nombre de la empresa
              </label>
              <input
                id="company-name"
                name="companyName"
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Ej. Nova Software"
                autoComplete="organization"
                enterKeyHint="next"
                minLength={2}
                maxLength={200}
                required
                disabled={controlsDisabled}
                aria-invalid="false"
                data-error="company-name-error"
                className={FIELD_INPUT_CLASS}
              />
              <div id="company-name-error" className={FIELD_ERROR_CLASS}>
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0"
                />
                <span>Ingresa el nombre de la empresa (mínimo 2 caracteres).</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="group flex flex-col">
                <label
                  htmlFor="company-sector"
                  className="mb-1.5 text-[13px] leading-[1.35] font-bold text-tinta"
                >
                  Sector
                </label>
                <select
                  id="company-sector"
                  name="sector"
                  value={form.sector}
                  onChange={(e) => updateField("sector", e.target.value)}
                  required
                  disabled={controlsDisabled}
                  aria-invalid="false"
                  data-error="company-sector-error"
                  className={FIELD_INPUT_CLASS}
                >
                  <option value="">Selecciona un sector</option>
                  {SECTOR_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <div id="company-sector-error" className={FIELD_ERROR_CLASS}>
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0"
                  />
                  <span>Selecciona el sector al que pertenece tu empresa.</span>
                </div>
              </div>

              <div className="group flex flex-col">
                <label
                  htmlFor="company-size"
                  className="mb-1.5 text-[13px] leading-[1.35] font-bold text-tinta"
                >
                  Tamaño
                </label>
                <select
                  id="company-size"
                  name="size"
                  value={form.size}
                  onChange={(e) => updateField("size", e.target.value)}
                  required
                  disabled={controlsDisabled}
                  aria-invalid="false"
                  data-error="company-size-error"
                  className={FIELD_INPUT_CLASS}
                >
                  <option value="">Selecciona un tamaño</option>
                  {COMPANY_SIZE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <div id="company-size-error" className={FIELD_ERROR_CLASS}>
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0"
                  />
                  <span>Selecciona el tamaño de tu empresa.</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="group flex flex-col">
                <label
                  htmlFor="company-city"
                  className="mb-1.5 text-[13px] leading-[1.35] font-bold text-tinta"
                >
                  Ciudad
                </label>
                <input
                  id="company-city"
                  name="city"
                  type="text"
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  placeholder="Ej. Morelia, Mich."
                  autoComplete="address-level2"
                  enterKeyHint="next"
                  maxLength={200}
                  required
                  disabled={controlsDisabled}
                  aria-invalid="false"
                  data-error="company-city-error"
                  className={FIELD_INPUT_CLASS}
                />
                <div id="company-city-error" className={FIELD_ERROR_CLASS}>
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0"
                  />
                  <span>Ingresa la ciudad principal de tu empresa.</span>
                </div>
              </div>

              <div className="group flex flex-col">
                <label
                  htmlFor="company-website"
                  className="mb-1.5 text-[13px] leading-[1.35] font-bold text-tinta"
                >
                  Sitio web
                </label>
                <input
                  id="company-website"
                  name="website"
                  type="url"
                  value={form.website}
                  onChange={(e) => updateField("website", e.target.value)}
                  placeholder="https://tuempresa.com"
                  autoComplete="url"
                  spellCheck={false}
                  enterKeyHint="next"
                  disabled={controlsDisabled}
                  aria-invalid="false"
                  data-error="company-website-error"
                  className={FIELD_INPUT_CLASS}
                />
                <div id="company-website-error" className={FIELD_ERROR_CLASS}>
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0"
                  />
                  <span>
                    Ingresa una URL válida comenzando con https:// o http://.
                  </span>
                </div>
              </div>
            </div>

            <div className="group flex flex-col">
              <label
                htmlFor="company-description"
                className="mb-1.5 text-[13px] leading-[1.35] font-bold text-tinta"
              >
                Descripción
              </label>
              <textarea
                id="company-description"
                name="description"
                rows={4}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Cuéntales a los estudiantes quién eres"
                maxLength={2000}
                disabled={controlsDisabled}
                aria-invalid="false"
                className={FIELD_TEXTAREA_CLASS}
              />
            </div>

            {statusMessage ? (
              <div
                role="status"
                aria-live="polite"
                className={`flex items-center gap-2 rounded-[10px] border px-3.5 py-2.5 text-[13px] leading-[1.4] font-medium ${
                  statusMessage.tone === "ok"
                    ? "border-[#15803D] bg-[#EEF8F0] text-[#14532D]"
                    : "border-[#B42318] bg-[#FEF3F2] text-[#7A271A]"
                }`}
              >
                {statusMessage.tone === "ok" ? (
                  <CheckCircle2
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#15803D]"
                  />
                ) : (
                  <AlertCircle
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#B42318]"
                  />
                )}
                <span>{statusMessage.text}</span>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                disabled={controlsDisabled}
                className="hover:!bg-marca-oscuro"
              >
                {isSaving ? "Guardando..." : "Guardar cambios"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                fullWidth
                disabled={controlsDisabled}
                onClick={handleCancel}
                className="hover:!bg-tinte"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </Card>

        <StudentPreviewCard
          name={form.name}
          sector={sectorLabel}
          city={form.city}
          logoUrl={form.logoUrl}
          rating={savedProfile.rating}
          reviewsCount={savedProfile.reviewsCount}
          verified={savedProfile.verified}
        />
      </div>

      <div ref={announcerRef} aria-live="polite" className="sr-only" />
    </div>
  );
}