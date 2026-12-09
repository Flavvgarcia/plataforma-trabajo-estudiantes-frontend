"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";

export default function EmpresaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState({
    name: "Empresa",
    role: "Cargando...",
  });

  useEffect(() => {
    let active = true;

    async function loadEmpresaSidebar() {
      try {
        const token =
          typeof window !== "undefined"
            ? window.localStorage.getItem("talented_access_token")
            : null;

        const response = await fetch("/empresa/perfil-empresa/perfil-api", {
          headers: {
            Accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          cache: "no-store",
        });

        if (!response.ok || !active) return;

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