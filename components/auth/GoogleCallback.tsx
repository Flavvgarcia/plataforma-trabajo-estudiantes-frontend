"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthServiceError, completarSesionNeon } from "./authService";

/** Regreso de Google: abre la sesión o manda a completar el registro. */
export function GoogleCallback() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    const siguiente = new URLSearchParams(window.location.search).get("siguiente");
    const destinoInterno = siguiente && siguiente.startsWith("/") && !siguiente.startsWith("//") ? siguiente : null;

    completarSesionNeon()
      .then((resultado) => {
        if (!vigente) return;
        if (!resultado) {
          setError("Tu cuenta de Google todavía no está registrada en Talented. Crea tu cuenta primero.");
          return;
        }
        router.replace(destinoInterno ?? resultado.redirectTo);
      })
      .catch((e: unknown) => {
        if (!vigente) return;
        setError(e instanceof AuthServiceError ? e.message : "No se pudo confirmar tu sesión.");
      });
    return () => {
      vigente = false;
    };
  }, [router]);

  if (error) {
    return (
      <div role="alert" className="mt-6 w-full rounded-[12px] border border-[#B42318] bg-[#FEF3F2] p-4 text-[14px] text-[#7A271A]">
        <p className="font-medium">{error}</p>
        <Link href="/login" className="mt-2 inline-block font-bold text-[#3730A3] underline">
          Volver a iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <p className="mt-6 text-[14px] text-[#4A4A68]" aria-live="polite">
      Confirmando tu sesión…
    </p>
  );
}
