import { createNeonAuth } from "@neon/auth/next/server";

/**
 * Instancia de Neon Auth del lado del servidor. Atiende `/api/auth/*` (inicio de sesión,
 * registro, Google y sesión) con cookies del mismo dominio de la app.
 * Se crea solo si están NEON_AUTH_BASE_URL y NEON_AUTH_COOKIE_SECRET.
 */
type NeonAuth = ReturnType<typeof createNeonAuth>;

let instancia: NeonAuth | null = null;

export function neonAuth(): NeonAuth | null {
  if (instancia) return instancia;
  const baseUrl = process.env.NEON_AUTH_BASE_URL?.trim();
  const secret = process.env.NEON_AUTH_COOKIE_SECRET?.trim();
  if (!baseUrl || !secret || secret.length < 32) return null;
  instancia = createNeonAuth({ baseUrl, cookies: { secret }, logLevel: "warn" });
  return instancia;
}
