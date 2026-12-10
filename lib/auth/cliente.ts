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

/** JWT vigente de Neon Auth para mandarlo al backend; `null` si no hay sesión. */
export async function obtenerJwtNeon(): Promise<string | null> {
  try {
    const { data } = (await authClient.getSession()) as {
      data?: { session?: { token?: string } | null } | null;
    };
    return data?.session?.token ?? null;
  } catch {
    return null;
  }
}
