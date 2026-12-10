/**
 * Cómo se inicia sesión:
 * - "neon" (por defecto): correo y contraseña o Google con Neon Auth. El backend valida el JWT.
 * - "dev": token de desarrollo del backend (solo con AUTH_MODO_DEV=true). No pide contraseña;
 *   sirve para probar en local sin Neon Auth y nunca debe usarse en producción.
 */
export type ModoAuth = "neon" | "dev";

export const MODO_AUTH: ModoAuth = process.env.NEXT_PUBLIC_AUTH_MODO === "dev" ? "dev" : "neon";
