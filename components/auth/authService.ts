import { MODO_AUTH } from "@/lib/auth/modo";
import { ErrorNeonAuth, authClient, llamarNeon, obtenerJwtNeon } from "@/lib/auth/cliente";
import {
  LLAVE_SALIDA,
  LLAVE_SESION,
  LLAVE_TOKEN,
  borrarSesion,
  guardarSesion,
  obtenerSesion,
  obtenerToken,
} from "@/lib/api/sesion";

export type UserRole = "estudiante" | "empresa";
export type BackendRole = "estudiante" | "reclutador" | "administrador";
export type AccountStatus = "activo" | "suspendido" | "pendiente_borrado";
export type AuthProvider = "correo" | "google";

export interface LoginPayload {
  role: UserRole;
  email: string;
  password: string;
}

export interface RegisterPayload {
  role: UserRole;
  fullName: string;
  companyName?: string;
  institution?: string;
  career?: string;
  /** AAAA-MM-DD, solo estudiantes. */
  birthDate?: string;
  email: string;
  password: string;
  acceptedPrivacyNotice: boolean;
  provider?: AuthProvider;
  /** La cuenta ya existe en Neon Auth (solo faltan los datos de Talented). */
  neonAccountExists?: boolean;
}

export interface BackendAccount {
  id: string;
  correo: string;
  nombre: string | null;
  rol: BackendRole;
  estado: AccountStatus;
}

export interface YoResponse {
  token: {
    auth_user_id: string;
    correo: string | null;
    nombre: string | null;
    origen: string;
  };
  registrado: boolean;
  cuenta: BackendAccount | null;
}

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  cuenta: BackendAccount;
  empresaId: string | null;
}

export interface AuthResult {
  session: AuthSession;
  redirectTo: string;
}

export type AuthErrorCode =
  | "INVALID_CREDENTIALS"
  | "MISSING_API_URL"
  | "NETWORK_ERROR"
  | "DEV_AUTH_DISABLED"
  | "NOT_REGISTERED"
  | "ALREADY_REGISTERED"
  | "ACCOUNT_FORBIDDEN"
  | "VALIDATION_ERROR"
  | "UNKNOWN_ERROR";

export class AuthServiceError extends Error {
  readonly code: AuthErrorCode;
  readonly status?: number;

  constructor(code: AuthErrorCode, message: string, status?: number) {
    super(message);
    this.name = "AuthServiceError";
    this.code = code;
    this.status = status;
  }
}

interface DevTokenResponse {
  access_token: string;
  token_type: string;
}

interface RegisterBackendResponse {
  usuario_id: string;
  rol: BackendRole;
  empresa_id: string | null;
}

interface FastApiValidationItem {
  msg?: string;
  loc?: Array<string | number>;
}

export const HOME_ROUTE = "/inicio";
export const ACCESS_TOKEN_STORAGE_KEY = LLAVE_TOKEN;
export const SESSION_STORAGE_KEY = LLAVE_SESION;


export function getHomeRouteForRole(role: BackendRole): string {
  switch (role) {
    case "reclutador":
      return "/empresa/inicio";
    case "administrador":
      return "/admin/inicio";
    case "estudiante":
    default:
      return "/inicio";
  }
}

export function getStoredAccessToken(): string | null {
  return obtenerToken();
}

export function getStoredSession(): AuthSession | null {
  return obtenerSesion();
}

export function saveStoredSession(session: AuthSession): void {
  guardarSesion(session);
}

export function clearStoredSession(): void {
  borrarSesion();
}

function deriveDisplayNameFromEmail(email: string): string {
  const localPart = email.split("@")[0]?.trim() ?? "";
  const cleaned = localPart.replace(/[._-]+/g, " ").trim();
  return cleaned.length >= 2 ? cleaned : "Usuario Talented";
}

async function extractErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const data = (await response.json()) as {
      detail?: string | FastApiValidationItem[];
    };
    if (typeof data.detail === "string" && data.detail.trim()) {
      return data.detail.trim();
    }
    if (Array.isArray(data.detail) && data.detail.length > 0) {
      const messages = data.detail
        .map((item) => item.msg?.replace(/^Value error,\s*/i, "").trim())
        .filter((msg): msg is string => Boolean(msg));
      if (messages.length > 0) {
        return messages.join(" ");
      }
    }
  } catch {
    // Respuesta sin cuerpo JSON válido.
  }
  return fallback;
}

/**
 * Las rutas de identidad pasan por el proxy único `/api` (app/api/[...ruta]).
 */
const AUTH_PROXY_BASE = "/api";

async function apiRequest(
  actionPath: string,
  init: RequestInit,
): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`${AUTH_PROXY_BASE}${actionPath}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...init.headers,
      },
    });
  } catch {
    throw new AuthServiceError(
      "NETWORK_ERROR",
      "No se pudo conectar con el servidor de Talented. Verifica que el backend esté activo.",
    );
  }

  if (response.status === 503) {
    const message = await extractErrorMessage(
      response,
      "Falta API_URL en .env.local con la URL del backend.",
    );
    throw new AuthServiceError("MISSING_API_URL", message, 503);
  }

  if (response.status === 502) {
    const message = await extractErrorMessage(
      response,
      "No se pudo conectar con el servidor de Talented. Verifica que el backend esté activo.",
    );
    throw new AuthServiceError("NETWORK_ERROR", message, 502);
  }

  return response;
}

export async function requestDevToken(
  email: string,
  fullName?: string,
): Promise<DevTokenResponse> {
  const normalizedEmail = email.trim().toLowerCase();
  const nombre = fullName?.trim() || deriveDisplayNameFromEmail(normalizedEmail);

  const response = await apiRequest("/dev-token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      correo: normalizedEmail,
      nombre,
    }),
  });

  if (response.status === 404) {
    throw new AuthServiceError(
      "DEV_AUTH_DISABLED",
      "El acceso por token local está desactivado en el backend (AUTH_MODO_DEV=false).",
      404,
    );
  }

  if (!response.ok) {
    const message = await extractErrorMessage(
      response,
      "No se pudo generar el token de acceso.",
    );
    throw new AuthServiceError(
      response.status === 422 ? "VALIDATION_ERROR" : "UNKNOWN_ERROR",
      message,
      response.status,
    );
  }

  return (await response.json()) as DevTokenResponse;
}

export async function fetchIdentity(accessToken: string): Promise<YoResponse> {
  const response = await apiRequest("/yo", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const message = await extractErrorMessage(
      response,
      "No se pudo validar tu sesión actual.",
    );
    throw new AuthServiceError("UNKNOWN_ERROR", message, response.status);
  }

  return (await response.json()) as YoResponse;
}

export async function fetchCurrentAccount(
  accessToken: string,
): Promise<BackendAccount> {
  const response = await apiRequest("/cuenta", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (response.status === 403) {
    const message = await extractErrorMessage(
      response,
      "Tu cuenta no está activa o requiere completar el registro.",
    );
    throw new AuthServiceError("ACCOUNT_FORBIDDEN", message, 403);
  }

  if (!response.ok) {
    const message = await extractErrorMessage(
      response,
      "No se pudo consultar la información de tu cuenta.",
    );
    throw new AuthServiceError("UNKNOWN_ERROR", message, response.status);
  }

  return (await response.json()) as BackendAccount;
}

/**
 * Token para el backend: en modo "neon" es el JWT de Neon Auth (ya con la sesión iniciada);
 * en modo "dev" es el token de desarrollo del backend (no valida contraseña).
 */
async function tokenDeAcceso(email: string, fullName?: string): Promise<DevTokenResponse> {
  if (MODO_AUTH === "dev") return requestDevToken(email, fullName);
  const jwt = await obtenerJwtNeon();
  if (!jwt) {
    throw new AuthServiceError(
      "UNKNOWN_ERROR",
      "No se pudo obtener tu sesión de Neon Auth. Inténtalo de nuevo.",
    );
  }
  return { access_token: jwt, token_type: "bearer" };
}

function errorDeNeon(error: unknown): AuthServiceError {
  if (error instanceof ErrorNeonAuth) {
    const code: AuthErrorCode =
      error.codigo === "invalid_credentials"
        ? "INVALID_CREDENTIALS"
        : error.codigo === "user_already_exists"
          ? "ALREADY_REGISTERED"
          : "VALIDATION_ERROR";
    return new AuthServiceError(code, error.message);
  }
  if (error instanceof AuthServiceError) return error;
  return new AuthServiceError("UNKNOWN_ERROR", "No se pudo completar la autenticación.");
}

/** Con un token ya obtenido, consulta la cuenta en el backend y guarda la sesión. */
async function abrirSesion(tokenData: DevTokenResponse): Promise<AuthResult | null> {
  const identity = await fetchIdentity(tokenData.access_token);
  if (!identity.registrado || !identity.cuenta) return null;

  const account = await fetchCurrentAccount(tokenData.access_token);
  const session: AuthSession = {
    accessToken: tokenData.access_token,
    tokenType: tokenData.token_type || "bearer",
    cuenta: account,
    empresaId: null,
  };
  saveStoredSession(session);
  return { session, redirectTo: getHomeRouteForRole(account.rol) };
}

export async function submitLogin(payload: LoginPayload): Promise<AuthResult> {
  if (MODO_AUTH === "neon") {
    try {
      await llamarNeon(() =>
        authClient.signIn.email({ email: payload.email.trim().toLowerCase(), password: payload.password }),
      );
    } catch (error) {
      throw errorDeNeon(error);
    }
  }

  const tokenData = await tokenDeAcceso(payload.email);
  const result = await abrirSesion(tokenData);
  if (!result) {
    clearStoredSession();
    throw new AuthServiceError(
      "NOT_REGISTERED",
      MODO_AUTH === "neon"
        ? "Tu cuenta existe, pero falta completar tu registro en Talented."
        : "No encontramos una cuenta registrada con este correo. Crea una cuenta primero.",
      404,
    );
  }
  return result;
}

/** Inicia sesión con Google. Neon Auth redirige a Google y regresa a `/auth/callback`. */
export async function iniciarConGoogle(siguiente?: string | null): Promise<void> {
  if (MODO_AUTH !== "neon") {
    throw new AuthServiceError(
      "VALIDATION_ERROR",
      "El acceso con Google necesita Neon Auth (NEXT_PUBLIC_AUTH_MODO=neon).",
    );
  }
  const destino = new URL("/auth/callback", window.location.origin);
  if (siguiente) destino.searchParams.set("siguiente", siguiente);
  try {
    await llamarNeon(() =>
      authClient.signIn.social({
        provider: "google",
        callbackURL: destino.toString(),
        errorCallbackURL: new URL("/login?error=google", window.location.origin).toString(),
      }),
    );
  } catch (error) {
    throw errorDeNeon(error);
  }
}

/**
 * Después de volver de Google: si la cuenta ya está registrada en Talented abre la sesión;
 * si no, regresa `null` para pedir los datos de registro.
 */
export async function completarSesionNeon(): Promise<AuthResult | null> {
  const tokenData = await tokenDeAcceso("");
  return abrirSesion(tokenData);
}

/** Cierra la sesión en Talented y en Neon Auth. */
export async function cerrarSesion(): Promise<void> {
  try {
    window.sessionStorage.setItem(LLAVE_SALIDA, "1");
  } catch {
    // Sin sessionStorage solo se pierde el aviso.
  }
  clearStoredSession();
  if (MODO_AUTH === "neon") {
    try {
      await authClient.signOut();
    } catch {
      // La sesión local ya se borró.
    }
  }
}

export async function submitRegister(
  payload: RegisterPayload,
): Promise<AuthResult> {
  if (!payload.acceptedPrivacyNotice) {
    throw new AuthServiceError(
      "VALIDATION_ERROR",
      "Para registrarte debes aceptar el aviso de privacidad.",
      422,
    );
  }

  const fullName = payload.fullName.trim();
  if (MODO_AUTH === "neon" && !payload.neonAccountExists) {
    const email = payload.email.trim().toLowerCase();
    try {
      await llamarNeon(() =>
        authClient.signUp.email({ email, password: payload.password, name: fullName }),
      );
    } catch (error) {
      // Si la cuenta ya existe en Neon Auth (por ejemplo, un registro anterior que no terminó en
      // Talented), se inicia sesión con la misma contraseña y se completa el registro.
      if (!(error instanceof ErrorNeonAuth) || error.codigo !== "user_already_exists") {
        throw errorDeNeon(error);
      }
      try {
        await llamarNeon(() => authClient.signIn.email({ email, password: payload.password }));
      } catch {
        throw new AuthServiceError(
          "ALREADY_REGISTERED",
          "Ya existe una cuenta con este correo. Inicia sesión con tu contraseña.",
        );
      }
    }
  }
  const tokenData = await tokenDeAcceso(payload.email, fullName);

  const requestBody =
    payload.role === "estudiante"
      ? {
          tipo: "estudiante" as const,
          acepto_aviso_privacidad: true,
          proveedor_auth: payload.provider ?? ("correo" as const),
          nombre: fullName,
          estudiante: {
            institucion: (payload.institution ?? "").trim(),
            carrera: (payload.career ?? "").trim(),
            es_egresado: false,
            fecha_nacimiento: payload.birthDate || null,
          },
        }
      : {
          tipo: "empresa" as const,
          acepto_aviso_privacidad: true,
          proveedor_auth: payload.provider ?? ("correo" as const),
          nombre: fullName,
          empresa: {
            nombre: (payload.companyName ?? "").trim(),
          },
        };

  const response = await apiRequest("/registro", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenData.access_token}`,
    },
    body: JSON.stringify(requestBody),
  });

  if (response.status === 409) {
    clearStoredSession();
    const message = await extractErrorMessage(
      response,
      "Esta cuenta ya está registrada.",
    );
    throw new AuthServiceError("ALREADY_REGISTERED", message, 409);
  }

  if (!response.ok) {
    clearStoredSession();
    const message = await extractErrorMessage(
      response,
      "No se pudo completar el registro. Verifica tus datos e inténtalo de nuevo.",
    );
    throw new AuthServiceError(
      response.status === 422 ? "VALIDATION_ERROR" : "UNKNOWN_ERROR",
      message,
      response.status,
    );
  }

  const registered = (await response.json()) as RegisterBackendResponse;
  const account = await fetchCurrentAccount(tokenData.access_token);

  const session: AuthSession = {
    accessToken: tokenData.access_token,
    tokenType: tokenData.token_type || "bearer",
    cuenta: account,
    empresaId: registered.empresa_id,
  };
  saveStoredSession(session);

  return {
    session,
    redirectTo: getHomeRouteForRole(account.rol),
  };
}
