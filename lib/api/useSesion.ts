"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch } from "./cliente";
import {
  EVENTO_SESION,
  INICIO_POR_ROL,
  LLAVE_SESION,
  borrarSesion,
  guardarSesion,
  type CuentaSesion,
  type RolBackend,
  type SesionGuardada,
} from "./sesion";

function suscribir(aviso: () => void): () => void {
  window.addEventListener("storage", aviso);
  window.addEventListener(EVENTO_SESION, aviso);
  return () => {
    window.removeEventListener("storage", aviso);
    window.removeEventListener(EVENTO_SESION, aviso);
  };
}

function leerCrudo(): string | null {
  try {
    return window.localStorage.getItem(LLAVE_SESION);
  } catch {
    return null;
  }
}

/** Sesión guardada. `undefined` mientras no se ha leído (en el servidor y en la hidratación). */
export function useSesion(): SesionGuardada | null | undefined {
  const crudo = useSyncExternalStore(suscribir, leerCrudo, () => undefined);
  return useMemo(() => {
    if (crudo === undefined) return undefined;
    if (!crudo) return null;
    try {
      const sesion = JSON.parse(crudo) as SesionGuardada;
      return sesion?.accessToken && sesion.cuenta ? sesion : null;
    } catch {
      return null;
    }
  }, [crudo]);
}

export type EstadoGuardia = "verificando" | "permitido";

/**
 * Protege una sección por rol:
 * - sin sesión, manda a `/login?siguiente=<ruta actual>`;
 * - con otro rol, manda al inicio de su rol;
 * - confirma la cuenta con `GET /cuenta` y cierra la sesión si el token expiró o la cuenta se suspendió.
 */
export function useGuardiaDeRol(rolRequerido: RolBackend): {
  estado: EstadoGuardia;
  cuenta: CuentaSesion | null;
} {
  const sesion = useSesion();
  const router = useRouter();
  const ruta = usePathname();

  const rolActual = sesion?.cuenta.rol;
  const token = sesion?.accessToken;

  useEffect(() => {
    if (sesion === undefined) return;
    if (sesion === null) {
      router.replace(`/login?siguiente=${encodeURIComponent(ruta || "/")}`);
      return;
    }
    if (rolActual !== rolRequerido && rolActual) {
      router.replace(INICIO_POR_ROL[rolActual]);
    }
  }, [sesion, rolActual, rolRequerido, router, ruta]);

  useEffect(() => {
    if (!token) return;
    let vigente = true;
    apiFetch("/cuenta", { token })
      .then(async (respuesta) => {
        if (!vigente) return;
        if (respuesta.status === 401 || respuesta.status === 403) {
          borrarSesion();
          return;
        }
        if (!respuesta.ok) return;
        const cuenta = (await respuesta.json()) as CuentaSesion;
        const actual = leerCrudo();
        if (!vigente || !actual) return;
        const guardada = JSON.parse(actual) as SesionGuardada;
        if (JSON.stringify(guardada.cuenta) !== JSON.stringify(cuenta)) {
          guardarSesion({ ...guardada, cuenta });
        }
      })
      .catch(() => {
        // Sin conexión: se conserva la sesión guardada.
      });
    return () => {
      vigente = false;
    };
  }, [token]);

  const permitido = Boolean(sesion && rolActual === rolRequerido);
  return { estado: permitido ? "permitido" : "verificando", cuenta: permitido ? sesion!.cuenta : null };
}
