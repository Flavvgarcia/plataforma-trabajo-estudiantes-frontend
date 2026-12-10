"use client";

import { createAuthClient, isAuthError } from "@neon/auth/next";

/** Cliente de Neon Auth en el navegador; habla con `/api/auth/*` del mismo dominio. */
export const authClient = createAuthClient();

type Resultado = { error?: { message?: string; code?: string } | null } | null | undefined;

export class ErrorNeonAuth extends Error {
  readonly codigo: string;

  constructor(mensaje: string, codigo: string) {
    super(mensaje);
    this.name = "ErrorNeonAuth";
    this.codigo = codigo;
  }
}

const MENSAJES: Record<string, string> = {
  invalid_credentials: "Correo o contraseña incorrectos.",
  user_already_exists: "Ya existe una cuenta con este correo. Inicia sesión.",
  weak_password: "La contraseña es muy débil. Usa al menos 8 caracteres.",
  password_too_short: "La contraseña debe tener al menos 8 caracteres.",
  email_not_verified: "Confirma tu correo antes de iniciar sesión.",
  too_many_requests: "Demasiados intentos. Espera un momento e inténtalo de nuevo.",
};

function traducir(codigo: string | undefined, mensaje: string | undefined): ErrorNeonAuth {
  const c = (codigo ?? "desconocido").toLowerCase();
  return new ErrorNeonAuth(MENSAJES[c] ?? mensaje ?? "No se pudo completar la autenticación.", c);
}

/** Ejecuta una llamada del cliente de Neon Auth y convierte cualquier error en `ErrorNeonAuth`. */
export async function llamarNeon<T extends Resultado>(llamada: () => Promise<T>): Promise<T> {
  let resultado: T;
  try {
    resultado = await llamada();
  } catch (error) {
    if (isAuthError(error)) throw traducir(error.code, error.message);
    if (error instanceof Error) throw traducir(undefined, error.message);
    throw traducir(undefined, undefined);
  }
  if (resultado?.error) throw traducir(resultado.error.code, resultado.error.message);
  return resultado;
}

function esJwt(valor: unknown): valor is string {
  return typeof valor === "string" && valor.split(".").length === 3;
}

/**
 * JWT vigente de Neon Auth para mandarlo al backend; `null` si no hay sesión.
 *
 * Ojo: `authClient.getSession()` puede responder desde la cookie de caché del servidor de
 * Next.js y entonces `session.token` es el token opaco de la sesión, no un JWT (el backend
 * respondería «Token mal formado»). Por eso el JWT se pide explícitamente:
 * 1) `GET /api/auth/token` (plugin JWT de Better Auth), y si no,
 * 2) `GET /api/auth/get-session?disableCookieCache=true`, que trae el encabezado `set-auth-jwt`.
 */
export async function obtenerJwtNeon(): Promise<string | null> {
  try {
    const r = await fetch("/api/auth/token", { cache: "no-store", credentials: "same-origin" });
    if (r.ok) {
      const datos = (await r.json().catch(() => null)) as { token?: string } | null;
      if (esJwt(datos?.token)) return datos.token;
    }
  } catch {
    // Se intenta con get-session.
  }
  try {
    const r = await fetch("/api/auth/get-session?disableCookieCache=true", {
      cache: "no-store",
      credentials: "same-origin",
    });
    const jwt = r.headers.get("set-auth-jwt");
    if (esJwt(jwt)) return jwt;
  } catch {
    // Sin sesión o sin conexión.
  }
  return null;
}
