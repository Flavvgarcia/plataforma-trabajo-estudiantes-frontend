import {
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
  email: string;
  password: string;
  acceptedPrivacyNotice: boolean;
  provider?: AuthProvider;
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

  const response = await apiRequest("/auth/dev/token", {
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

export async function submitLogin(payload: LoginPayload): Promise<AuthResult> {
  const tokenData = await requestDevToken(payload.email);
  const identity = await fetchIdentity(tokenData.access_token);

  if (!identity.registrado || !identity.cuenta) {
    clearStoredSession();
    throw new AuthServiceError(
      "NOT_REGISTERED",
      "No encontramos una cuenta registrada con este correo. Crea una cuenta primero.",
      404,
    );
  }

  const account = await fetchCurrentAccount(tokenData.access_token);
  const session: AuthSession = {
    accessToken: tokenData.access_token,
    tokenType: tokenData.token_type || "bearer",
    cuenta: account,
    empresaId: null,
  };
  saveStoredSession(session);

  return {
    session,
    redirectTo: getHomeRouteForRole(account.rol),
  };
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
  const tokenData = await requestDevToken(payload.email, fullName);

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
