"use client";

import { useEffect, useMemo, useState } from "react";
import { DetalleUsuario } from "./DetalleUsuario";
import { ETIQUETA_ROL, ESTILO_ESTADO } from "./formato";
import { mockResumenUsuarios, mockUsuarios } from "./mockUsuarios";
import type { FiltroUsuarios, ResumenUsuarios, UsuarioAdmin } from "./types";
import { UsuariosFiltros } from "./UsuariosFiltros";
import { UsuariosStats } from "./UsuariosStats";
import { UsuariosTabla } from "./UsuariosTabla";

const POR_PAGINA = 6;

function normalizar(texto: string) {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function coincideFiltro(u: UsuarioAdmin, filtro: FiltroUsuarios) {
  switch (filtro) {
    case "estudiantes":
      return u.rol === "estudiante";
    case "empresas":
      return u.rol === "reclutador";
    case "suspendidos":
      return u.estado === "suspendido";
    default:
      return true;
  }
}

function exportarCsv(usuarios: UsuarioAdmin[]) {
  const columnas = ["Nombre", "Correo", "Tipo", "Registro", "Perfil completo (%)", "Estado"];
  const filas = usuarios.map((u) => [
    u.nombre,
    u.correo,
    ETIQUETA_ROL[u.rol],
    u.creado_en.slice(0, 10),
    String(u.perfil_completo),
    ESTILO_ESTADO[u.estado].label,
  ]);
  const csv = [columnas, ...filas]
    .map((fila) => fila.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "usuarios.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function UsuariosAdminView() {
  // TODO(backend): reemplazar mocks por GET /admin/usuarios y GET /admin/usuarios/resumen.
  // Los administradores no se listan en esta vista.
  const [usuarios, setUsuarios] = useState(() => mockUsuarios.filter((u) => u.rol !== "administrador"));
  const [resumen, setResumen] = useState<ResumenUsuarios>(mockResumenUsuarios);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<FiltroUsuarios>("todos");
  const [pagina, setPagina] = useState(0);
  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(usuarios[0]?.id ?? null);
  const [aviso, setAviso] = useState("");
  const [ahora, setAhora] = useState<Date | null>(null);

  // Se lee la hora en el cliente (no en el prerender) para mostrar "hoy, 09:14".
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAhora(new Date());
  }, []);

  const filtrados = useMemo(() => {
    const q = normalizar(busqueda.trim());
    return usuarios.filter(
      (u) => coincideFiltro(u, filtro) && (!q || normalizar(`${u.nombre} ${u.correo}`).includes(q)),
    );
  }, [usuarios, busqueda, filtro]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas - 1);
  const visibles = filtrados.slice(paginaActual * POR_PAGINA, (paginaActual + 1) * POR_PAGINA);
  const seleccionado = usuarios.find((u) => u.id === seleccionadoId) ?? null;

  const cambiarBusqueda = (valor: string) => {
    setBusqueda(valor);
    setPagina(0);
  };
  const cambiarFiltro = (valor: FiltroUsuarios) => {
    setFiltro(valor);
    setPagina(0);
  };

  // TODO(backend): PATCH /admin/usuarios/:id { estado } y registrar evento en auditoría.
  const cambiarSuspension = (u: UsuarioAdmin) => {
    const suspender = u.estado !== "suspendido";
    setUsuarios((lista) =>
      lista.map((x) => (x.id === u.id ? { ...x, estado: suspender ? "suspendido" : "activo" } : x)),
    );
    setResumen((r) => ({ ...r, suspendidos: r.suspendidos + (suspender ? 1 : -1) }));
    setAviso(suspender ? `Se suspendió la cuenta de ${u.nombre}.` : `Se reactivó la cuenta de ${u.nombre}.`);
  };

  // TODO(backend): enviar correo de restablecimiento vía Neon Auth.
  const restablecerContrasena = (u: UsuarioAdmin) => {
    setAviso(`Se enviará un enlace para restablecer la contraseña a ${u.correo}.`);
  };

  // TODO: definir la ruta del perfil completo (p. ej. /admin/usuarios/[id]).
  const verPerfilCompleto = (u: UsuarioAdmin) => {
    setAviso(`El perfil completo de ${u.nombre} estará disponible próximamente.`);
  };

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            Usuarios
          </h1>
          <p className="mt-1 text-[15px] text-[#4A4A68]">Estudiantes y empresas registrados</p>
        </div>
        <button
          type="button"
          onClick={() => exportarCsv(filtrados)}
          className="h-11 rounded-xl border-2 border-[#3730A3] bg-white px-5 text-[14px] font-semibold text-[#3730A3] hover:bg-[#EEEDFC]"
        >
          Exportar lista
        </button>
      </header>

      <div className="mt-6">
        <UsuariosStats resumen={resumen} />
      </div>

      <div className="mt-6">
        <UsuariosFiltros
          busqueda={busqueda}
          onBusqueda={cambiarBusqueda}
          filtro={filtro}
          onFiltro={cambiarFiltro}
        />
      </div>

      <p role="status" aria-live="polite" className={aviso ? "mt-4 rounded-xl bg-[#EEEDFC] px-4 py-2 text-[14px] text-[#3730A3]" : "sr-only"}>
        {aviso}
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <UsuariosTabla
          usuarios={visibles}
          seleccionadoId={seleccionadoId}
          onSeleccionar={setSeleccionadoId}
          desde={filtrados.length === 0 ? 0 : paginaActual * POR_PAGINA + 1}
          hasta={paginaActual * POR_PAGINA + visibles.length}
          total={filtrados.length}
          onAnterior={() => setPagina(paginaActual - 1)}
          onSiguiente={() => setPagina(paginaActual + 1)}
          puedeAnterior={paginaActual > 0}
          puedeSiguiente={paginaActual < totalPaginas - 1}
        />
        <DetalleUsuario
          usuario={seleccionado}
          ahora={ahora}
          onVerPerfilCompleto={verPerfilCompleto}
          onRestablecerContrasena={restablecerContrasena}
          onCambiarSuspension={cambiarSuspension}
        />
      </div>
    </div>
  );
}
