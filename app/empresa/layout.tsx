"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { obtenerToken } from "@/lib/api/sesion";

export default function EmpresaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Vacío mientras llega el perfil: el menú muestra un esqueleto en lugar de «Cargando…».
  const [user, setUser] = useState({ name: "", role: "" });

  useEffect(() => {
    let active = true;

    async function loadEmpresaSidebar() {
      try {
        const token = obtenerToken();

        const response = await fetch("/api/empresa/perfil", {
          headers: {
            Accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          cache: "no-store",
        });

        if (!active) return;
        if (!response.ok) {
          setUser({ name: "Empresa", role: "Perfil sin completar" });
          return;
        }

        const data = (await response.json()) as {
          nombre?: string;
          verificada?: boolean;
        };

        if (!active) return;

        setUser({
          name: data.nombre?.trim() || "Empresa",
          role: data.verificada
            ? "Empresa verificada"
            : "Verificación pendiente",
        });
      } catch {
        if (active) {
          setUser({ name: "Empresa", role: "Sin conexión" });
        }
      }
    }

    loadEmpresaSidebar();

    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell variant="empresa" user={user}>
      {children}
    </AppShell>
  );
}