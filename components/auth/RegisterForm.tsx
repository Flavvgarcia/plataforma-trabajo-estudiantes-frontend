"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth/cliente";
import { MODO_AUTH } from "@/lib/auth/modo";
import {
  AuthServiceError,
  iniciarConGoogle,
  submitRegister,
  type AuthErrorCode,
  type UserRole,
} from "./authService";
import { GoogleAuthButton } from "./GoogleAuthButton";
import { PasswordInput } from "./PasswordInput";
import privacyStyles from "./privacyCheckbox.module.css";
import { RoleSelector } from "./RoleSelector";
import {
  AUTH_ERROR_CLASS,
  AUTH_INPUT_CLASS,
  useAccessibleValidation,
} from "./useAccessibleValidation";

const PASSWORD_PATTERN = "(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\\W_]).{8,}";
const REGLAS_CONTRASENA: Array<[RegExp, string]> = [
  [/.{8,}/, "mínimo 8 caracteres"],
  [/[A-Z]/, "una mayúscula"],
  [/[a-z]/, "una minúscula"],
  [/\d/, "un número"],
  [/[\W_]/, "un símbolo"],
];

/** Solo los requisitos que la contraseña todavía no cumple. */
function reglasFaltantes(valor: string): string[] {
  return REGLAS_CONTRASENA.filter(([regla]) => !regla.test(valor)).map(([, texto]) => texto);
}

/** Rol elegido antes de ir a Google, para recordarlo al completar el registro. */
const LLAVE_ROL_REGISTRO = "talented_rol_registro";

function fechaMaximaNacimiento(): string {
  const hoy = new Date();
  hoy.setFullYear(hoy.getFullYear() - 14);
  return hoy.toISOString().slice(0, 10);
}

interface RegisterFormProps {
  /** "completar": la cuenta ya existe en Neon Auth (por ejemplo, entró con Google) y solo faltan sus datos. */
  modo?: "nuevo" | "completar";
}

export function RegisterForm({ modo = "nuevo" }: RegisterFormProps) {
  const completando = modo === "completar";
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const announcerRef = useRef<HTMLDivElement>(null);

  const [role, setRole] = useState<UserRole>("estudiante");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [institution, setInstitution] = useState("");
  const [career, setCareer] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedPrivacyNotice, setAcceptedPrivacyNotice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<{
    message: string;
    code?: AuthErrorCode;
  } | null>(null);

  useAccessibleValidation(formRef, announcerRef);

  // Al completar el registro, el correo y el nombre vienen de la sesión de Neon Auth.
  useEffect(() => {
    if (!completando) return;
    let vigente = true;
    const rolGuardado = window.sessionStorage.getItem(LLAVE_ROL_REGISTRO);
    authClient
      .getSession()
      .then((respuesta) => {
        if (!vigente) return;
        const usuario = (respuesta as { data?: { user?: { email?: string; name?: string } } | null })
          .data?.user;
        if (!usuario?.email) {
          router.replace("/login");
          return;
        }
        setEmail(usuario.email);
        setFullName((actual) => actual || usuario.name || "");
        if (rolGuardado === "empresa" || rolGuardado === "estudiante") setRole(rolGuardado);
      })
      .catch(() => {
        if (vigente) router.replace("/login");
      });
    return () => {
      vigente = false;
    };
  }, [completando, router]);

  const handleGoogleClick = async () => {
    setApiError(null);
    setIsSubmitting(true);
    try {
      window.sessionStorage.setItem(LLAVE_ROL_REGISTRO, role);
      await iniciarConGoogle(null);
    } catch (error) {
      setApiError({
        message:
          error instanceof AuthServiceError
            ? error.message
            : "No se pudo continuar con Google. Inténtalo nuevamente.",
      });
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      return;
    }

    setApiError(null);
    setIsSubmitting(true);
    try {
      const result = await submitRegister({
        role,
        fullName: fullName.trim(),
        companyName: role === "empresa" ? companyName.trim() : undefined,
        institution: role === "estudiante" ? institution.trim() : undefined,
        career: role === "estudiante" ? career.trim() : undefined,
        birthDate: role === "estudiante" ? birthDate || undefined : undefined,
        email: email.trim(),
        password,
        acceptedPrivacyNotice,
        provider:
          completando && new URLSearchParams(window.location.search).get("via") === "google"
            ? "google"
            : "correo",
        neonAccountExists: completando,
      });
      window.sessionStorage.removeItem(LLAVE_ROL_REGISTRO);
      router.push(result.redirectTo);
    } catch (error) {
      if (error instanceof AuthServiceError) {
        setApiError({ message: error.message, code: error.code });
      } else {
        setApiError({
          message: "No se pudo crear tu cuenta. Inténtalo nuevamente.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <RoleSelector
        role={role}
        onChange={(nextRole) => {
          setRole(nextRole);
          setApiError(null);
        }}
      />

      {completando ? (
        <p className="mt-4 rounded-[10px] bg-[#EEEDFC] px-3.5 py-2.5 text-[13px] leading-[1.45] text-[#12122B]">
          Ya iniciaste sesión{email ? <> como <strong>{email}</strong></> : null}. Solo faltan tus datos para usar Talented.
        </p>
      ) : (
        <>
          <GoogleAuthButton
            label="Continuar con Google"
            disabled={isSubmitting || MODO_AUTH === "dev"}
            onClick={handleGoogleClick}
          />

          <div className="my-5 flex items-center gap-3" role="separator">
            <span className="h-px flex-1 bg-[#E4E3F1]" aria-hidden="true" />
            <span className="text-[13px] whitespace-nowrap text-[#4A4A68]">
              o con tu correo
            </span>
            <span className="h-px flex-1 bg-[#E4E3F1]" aria-hidden="true" />
          </div>
        </>
      )}

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
        {role === "empresa" ? (
          <div className="group flex flex-col">
            <label
              htmlFor="company-name"
              className="mb-1.5 text-[13px] leading-[1.35] font-bold text-[#12122B]"
            >
              Nombre de la empresa
            </label>
            <input
              id="company-name"
              name="company-name"
              type="text"
              value={companyName}
              onChange={(e) => {
                setCompanyName(e.target.value);
                if (apiError) setApiError(null);
              }}
              placeholder="Ej. Innovación Digital S.A."
              autoComplete="organization"
              enterKeyHint="next"
              minLength={2}
              maxLength={200}
              required
              aria-invalid="false"
              data-error="register-company-error"
              className={AUTH_INPUT_CLASS}
            />
            <div id="register-company-error" className={AUTH_ERROR_CLASS}>
              <span
                role="img"
                aria-label="Error"
                className="shrink-0 font-bold"
              >
                !
              </span>
              <span>Ingresa el nombre de tu empresa (mínimo 2 caracteres).</span>
            </div>
          </div>
        ) : null}

        <div className="group flex flex-col">
          <label
            htmlFor="full-name"
            className="mb-1.5 text-[13px] leading-[1.35] font-bold text-[#12122B]"
          >
            {role === "empresa" ? "Nombre de contacto" : "Nombre completo"}
          </label>
          <input
            id="full-name"
            name="full-name"
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (apiError) setApiError(null);
            }}
            placeholder={
              role === "empresa"
                ? "Ej. Carlos Mendoza"
                : "Ej. Sofía Hernández"
            }
            autoComplete="name"
            enterKeyHint="next"
            minLength={2}
            maxLength={200}
            required
            aria-invalid="false"
            data-error="register-name-error"
            className={AUTH_INPUT_CLASS}
          />
          <div id="register-name-error" className={AUTH_ERROR_CLASS}>
            <span role="img" aria-label="Error" className="shrink-0 font-bold">
              !
            </span>
            <span>Ingresa tu nombre para crear la cuenta.</span>
          </div>
        </div>

        {role === "estudiante" ? (
          <>
            <div className="group flex flex-col">
              <label
                htmlFor="institution"
                className="mb-1.5 text-[13px] leading-[1.35] font-bold text-[#12122B]"
              >
                Institución educativa
              </label>
              <input
                id="institution"
                name="institution"
                type="text"
                value={institution}
                onChange={(e) => {
                  setInstitution(e.target.value);
                  if (apiError) setApiError(null);
                }}
                placeholder="Ej. Instituto Tecnológico de Morelia"
                autoComplete="organization"
                enterKeyHint="next"
                minLength={2}
                maxLength={200}
                required
                aria-invalid="false"
                data-error="register-institution-error"
                className={AUTH_INPUT_CLASS}
              />
              <div id="register-institution-error" className={AUTH_ERROR_CLASS}>
                <span
                  role="img"
                  aria-label="Error"
                  className="shrink-0 font-bold"
                >
                  !
                </span>
                <span>
                  Ingresa tu institución educativa (mínimo 2 caracteres).
                </span>
              </div>
            </div>

            <div className="group flex flex-col">
              <label
                htmlFor="career"
                className="mb-1.5 text-[13px] leading-[1.35] font-bold text-[#12122B]"
              >
                Carrera
              </label>
              <input
                id="career"
                name="career"
                type="text"
                value={career}
                onChange={(e) => {
                  setCareer(e.target.value);
                  if (apiError) setApiError(null);
                }}
                placeholder="Ej. Ingeniería en Sistemas Computacionales"
                enterKeyHint="next"
                minLength={2}
                maxLength={200}
                required
                aria-invalid="false"
                data-error="register-career-error"
                className={AUTH_INPUT_CLASS}
              />
              <div id="register-career-error" className={AUTH_ERROR_CLASS}>
                <span
                  role="img"
                  aria-label="Error"
                  className="shrink-0 font-bold"
                >
                  !
                </span>
                <span>Ingresa tu carrera (mínimo 2 caracteres).</span>
              </div>
            </div>

            <div className="group flex flex-col">
              <label
                htmlFor="birth-date"
                className="mb-1.5 text-[13px] leading-[1.35] font-bold text-[#12122B]"
              >
                Fecha de nacimiento
              </label>
              <input
                id="birth-date"
                name="birth-date"
                type="date"
                value={birthDate}
                onChange={(e) => {
                  setBirthDate(e.target.value);
                  if (apiError) setApiError(null);
                }}
                min="1940-01-01"
                max={fechaMaximaNacimiento()}
                required
                aria-invalid="false"
                aria-describedby="birth-date-hint"
                data-error="register-birth-error"
                className={AUTH_INPUT_CLASS}
              />
              <p id="birth-date-hint" className="mt-1 text-[12px] leading-[1.4] text-[#4A4A68]">
                Si eres menor de edad, algunas funciones piden el permiso de tu madre, padre o tutor.
              </p>
              <div id="register-birth-error" className={AUTH_ERROR_CLASS}>
                <span role="img" aria-label="Error" className="shrink-0 font-bold">
                  !
                </span>
                <span>Ingresa tu fecha de nacimiento (debes tener al menos 14 años).</span>
              </div>
            </div>
          </>
        ) : null}

        {completando ? null : (
          <>
        <div className="group flex flex-col">
          <label
            htmlFor="email"
            className="mb-1.5 text-[13px] leading-[1.35] font-bold text-[#12122B]"
          >
            Correo electrónico
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (apiError) setApiError(null);
            }}
            placeholder={
              role === "empresa" ? "contacto@empresa.com" : "nombre@correo.com"
            }
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            required
            aria-invalid="false"
            data-error="register-email-error"
            className={AUTH_INPUT_CLASS}
          />
          <div id="register-email-error" className={AUTH_ERROR_CLASS}>
            <span role="img" aria-label="Error" className="shrink-0 font-bold">
              !
            </span>
            <span>
              Ingresa un correo válido con el formato nombre@correo.com.
            </span>
          </div>
        </div>

        <PasswordInput
          id="new-password"
          name="new-password"
          label="Contraseña"
          placeholder="Crea una contraseña segura"
          autoComplete="new-password"
          errorId="register-password-error"
          errorMessage={
            reglasFaltantes(password).length > 0
              ? `Falta: ${reglasFaltantes(password).join(", ")}.`
              : "Revisa tu contraseña."
          }
          value={password}
          onChange={(value) => {
            setPassword(value);
            if (apiError) setApiError(null);
          }}
          minLength={8}
          pattern={PASSWORD_PATTERN}
          describedBy="register-password-rules"
          enterKeyHint="done"
          hintContent={
            <p
              id="register-password-rules"
              className="mb-2 text-[12px] leading-[1.4] text-[#4A4A68]"
            >
              Mínimo 8 caracteres, con mayúscula, minúscula, número y símbolo.
            </p>
          }
        />

          </>
        )}

        <div className="group flex flex-col">
          <label htmlFor="privacy-consent" className={privacyStyles.label}>
            <input
              id="privacy-consent"
              name="privacy-consent"
              type="checkbox"
              checked={acceptedPrivacyNotice}
              onChange={(e) => {
                setAcceptedPrivacyNotice(e.target.checked);
                if (apiError) setApiError(null);
              }}
              required
              aria-invalid="false"
              data-error="register-privacy-error"
              className={privacyStyles.checkbox}
            />
            <span className={privacyStyles.text}>
              Acepto el{" "}
              <strong className="font-semibold text-[#12122B]">
                aviso de privacidad
              </strong>{" "}
              de Talented para crear mi cuenta.
            </span>
          </label>
          <div id="register-privacy-error" className={AUTH_ERROR_CLASS}>
            <span role="img" aria-label="Error" className="shrink-0 font-bold">
              !
            </span>
            <span>Debes aceptar el aviso de privacidad para registrarte.</span>
          </div>
        </div>

        {apiError ? (
          <div
            role="alert"
            className="rounded-[10px] border border-[#B42318] bg-[#FEF3F2] px-3.5 py-2.5 text-[13px] leading-[1.45] text-[#7A271A]"
          >
            <p className="font-medium">{apiError.message}</p>
            {apiError.code === "ALREADY_REGISTERED" ? (
              <p className="mt-1">
                <Link
                  href="/login"
                  className="font-bold text-[#3730A3] underline"
                >
                  Ir a iniciar sesión
                </Link>
              </p>
            ) : null}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-[12px] border-2 border-[#3730A3] bg-white px-4 text-[15px] leading-none font-bold text-[#3730A3] transition-colors hover:bg-[#EEEDFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isSubmitting
            ? "Guardando..."
            : completando
              ? "Completar registro"
              : "Crear cuenta con correo"}
        </button>
      </form>

      <p className="mt-4 text-center text-[13px] leading-[1.4] text-[#4A4A68]">
        ¿Ya tienes cuenta?{" "}
        <Link
          href="/login"
          className="inline-flex min-h-[44px] items-center font-bold text-[#3730A3] hover:underline focus-visible:rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
        >
          Iniciar sesión
        </Link>
      </p>

      <div ref={announcerRef} aria-live="polite" className="sr-only" />
    </div>
  );
}
