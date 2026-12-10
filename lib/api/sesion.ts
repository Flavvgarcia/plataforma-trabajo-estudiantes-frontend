/**
 * Sesión del usuario guardada en el navegador.
 * Es el único lugar que conoce las llaves de almacenamiento; el resto del
 * código usa estas funciones.
 */

export type RolBackend = "estudiante" | "reclutador" | "administrador";
export type EstadoCuenta = "activo" | "suspendido" | "pendiente_borrado";

export interface CuentaSesion {
  id: string;
  correo: string;
  nombre: string | null;
  rol: RolBackend;
  estado: EstadoCuenta;
}

export interface SesionGuardada {
  accessToken: string;
  tokenType: string;
  cuenta: CuentaSesion;
  empresaId: string | null;
}

export const LLAVE_TOKEN = "talented_access_token";
export const LLAVE_SESION = "talented_session";
/** Marca (en sessionStorage) que el usuario cerró sesión a propósito. */
export const LLAVE_SALIDA = "talented_salida";
/** Evento que avisa a la misma pestaña que la sesión cambió (`storage` solo avisa a otras pestañas). */
export const EVENTO_SESION = "talented-sesion";

function avisarCambio(): void {
  window.dispatchEvent(new Event(EVENTO_SESION));
}

export const INICIO_POR_ROL: Record<RolBackend, string> = {
  estudiante: "/inicio",
  reclutador: "/empresa/inicio",
  administrador: "/admin/inicio",
};

export function obtenerToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(LLAVE_TOKEN);
  } catch {
    return null;
  }
}

export function obtenerSesion(): SesionGuardada | null {
  if (typeof window === "undefined") return null;
  try {
    const crudo = window.localStorage.getItem(LLAVE_SESION);
    return crudo ? (JSON.parse(crudo) as SesionGuardada) : null;
  } catch {
    return null;
  }
}

export function guardarSesion(sesion: SesionGuardada): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LLAVE_TOKEN, sesion.accessToken);
    window.localStorage.setItem(LLAVE_SESION, JSON.stringify(sesion));
    avisarCambio();
  } catch {
    // Cuota llena o modo privado: la sesión dura solo esta pestaña.
  }
}

export function borrarSesion(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LLAVE_TOKEN);
    window.localStorage.removeItem(LLAVE_SESION);
    avisarCambio();
  } catch {
    // Ignorar errores del almacenamiento del navegador.
  }
}
