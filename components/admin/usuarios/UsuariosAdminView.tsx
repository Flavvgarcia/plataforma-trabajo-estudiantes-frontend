"use client";

import { useEffect, useState } from "react";
import { CambiarEstadoModal } from "./CambiarEstadoModal";
import { DetalleUsuario } from "./DetalleUsuario";
import { ETIQUETA_ROL, ESTILO_ESTADO } from "./formato";
import type { FiltroUsuarios, ListaUsuarios, ResumenUsuarios, UsuarioAdmin } from "./types";
import { UsuariosFiltros } from "./UsuariosFiltros";
import { UsuariosStats } from "./UsuariosStats";
import { UsuariosTabla } from "./UsuariosTabla";
import {
  ApiError,
  MOTIVO_MAX,
  MOTIVO_MIN,
  cambiarEstadoUsuario,
  listarTodosLosUsuarios,
  listarUsuarios,
  obtenerResumenUsuarios,
  type Origen,
} from "./usuariosService";

const POR_PAGINA = 6;
const RESUMEN_VACIO: ResumenUsuarios = { total: 0, estudiantes: 0, empresas: 0, suspendidos: 0 };

function mensajeError(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 401) return "Tu sesión no es válida o expiró. Inicia sesión de nuevo como administrador.";
    if (error.status === 403) return `No tienes acceso: ${error.message}`;
    return error.message;
  }
  return "Ocurrió un error inesperado.";
}

function exportarCsv(usuarios: UsuarioAdmin[]) {
  const columnas = ["Nombre", "Correo", "Tipo", "Registro", "Perfil completo (%)", "Estado"];
  const filas = usuarios.map((u) => [
    u.nombre,
    u.correo,
    ETIQUETA_ROL[u.rol],
    u.creado_en.slice(0, 10),
    u.perfil_completo === null ? "" : String(u.perfil_completo),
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

interface Pagina {
  clave: string;
  datos: (ListaUsuarios & { origen: Origen }) | null;
  error: string;
}

export function UsuariosAdminView() {
  const [busqueda, setBusqueda] = useState("");
  const [busquedaAplicada, setBusquedaAplicada] = useState("");
  const [filtro, setFiltro] = useState<FiltroUsuarios>("todos");
  const [pagina, setPagina] = useState(1);
  const [recargas, setRecargas] = useState(0);

  const [lista, setLista] = useState<Pagina>({ clave: "", datos: null, error: "" });
  const [resumen, setResumen] = useState<ResumenUsuarios>(RESUMEN_VACIO);
  const [seleccionado, setSeleccionado] = useState<UsuarioAdmin | null>(null);
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [cambioEstado, setCambioEstado] = useState<UsuarioAdmin | null>(null);
  const [ahora, setAhora] = useState<Date | null>(null);

  // Se lee la hora en el cliente (no en el prerender) para mostrar "hoy, 09:14".
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAhora(new Date());
  }, []);

  // Espera a que el usuario deje de escribir antes de consultar la API.
  useEffect(() => {
    const t = setTimeout(() => setBusquedaAplicada(busqueda), 300);
    return () => clearTimeout(t);
  }, [busqueda]);

  // Lista paginada: se vuelve a pedir al cambiar búsqueda, filtro, página o tras una acción.
  const clave = JSON.stringify([busquedaAplicada, filtro, pagina, recargas]);
  useEffect(() => {
    const control = new AbortController();
    listarUsuarios({ busqueda: busquedaAplicada, filtro, pagina, porPagina: POR_PAGINA }, control.signal)
      .then((datos) => {
        setLista({ clave, datos, error: "" });
        // Selecciona el primero si no hay selección.
        setSeleccionado((actual) => actual ?? datos.usuarios[0] ?? null);
      })
      .catch((error: unknown) => {
        if (control.signal.aborted) return;
        setLista({ clave, datos: null, error: mensajeError(error) });
      });
    return () => control.abort();
  }, [clave, busquedaAplicada, filtro, pagina]);

  useEffect(() => {
    const control = new AbortController();
    obtenerResumenUsuarios(control.signal)
      .then(setResumen)
      .catch(() => {
        // El error ya se muestra con la lista.
      });
    return () => control.abort();
  }, [recargas]);

  const cargando = lista.clave !== clave;
  const datos = lista.datos;
  const origen: Origen = datos?.origen ?? "api";
  const usuarios = datos?.usuarios ?? [];
  const total = datos?.total ?? 0;
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const desde = usuarios.length === 0 ? 0 : (pagina - 1) * POR_PAGINA + 1;

  const cambiarBusqueda = (valor: string) => {
    setBusqueda(valor);
    setPagina(1);
  };
  const cambiarFiltro = (valor: FiltroUsuarios) => {
    setFiltro(valor);
    setPagina(1);
  };
  const seleccionar = (id: string) => {
    setSeleccionado(usuarios.find((u) => u.id === id) ?? null);
  };

  // Abre el modal; el backend exige un motivo (queda en la bitácora de auditoría).
  const cambiarSuspension = (u: UsuarioAdmin) => setCambioEstado(u);

  // Si falla, el error se lanza para que el modal lo muestre y siga abierto.
  const confirmarCambioEstado = async (u: UsuarioAdmin, motivo: string) => {
    const suspender = u.estado !== "suspendido";
    let actualizado: UsuarioAdmin;
    try {
      actualizado = await cambiarEstadoUsuario(u.id, suspender ? "suspendido" : "activo", motivo, origen);
    } catch (error) {
      throw new Error(`No se pudo cambiar el estado: ${mensajeError(error)}`);
    }
    setCambioEstado(null);
    setSeleccionado(actualizado);
    setRecargas((n) => n + 1);
    setAviso(suspender ? `Se suspendió la cuenta de ${u.nombre}.` : `Se reactivó la cuenta de ${u.nombre}.`);
  };

  // TODO(backend): enviar correo de restablecimiento vía Neon Auth (aún no hay endpoint).
  const restablecerContrasena = (u: UsuarioAdmin) => {
    setAviso(`El restablecimiento de contraseña para ${u.correo} estará disponible próximamente.`);
  };

  // TODO: definir la ruta del perfil completo (p. ej. /admin/usuarios/[id]) con GET /admin/usuarios/{id},
  // que ya existe en el backend (perfil, CV, reseñas o empresa, y consentimientos).
  const verPerfilCompleto = (u: UsuarioAdmin) => {
    setAviso(`El perfil completo de ${u.nombre} estará disponible próximamente.`);
  };

  const exportar = async () => {
    setOcupado(true);
    try {
      exportarCsv(await listarTodosLosUsuarios({ busqueda: busquedaAplicada, filtro }));
    } catch (error) {
      setAviso(`No se pudo exportar: ${mensajeError(error)}`);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            Usuarios
          </h1>
          <p className="mt-1 text-[15px] text-[#4A4A68]">
            Estudiantes y empresas registrados{origen === "demo" ? " · datos de ejemplo (la API aún no responde)" : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={exportar}
          disabled={ocupado || total === 0}
          className="h-11 rounded-xl border-2 border-[#3730A3] bg-white px-5 text-[14px] font-semibold text-[#3730A3] hover:bg-[#EEEDFC] disabled:cursor-not-allowed disabled:opacity-40"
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

      {lista.error && !cargando && (
        <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FDECEC] px-4 py-3 text-[14px] text-[#B42318]">
          <span>{lista.error}</span>
          <button
            type="button"
            onClick={() => setRecargas((n) => n + 1)}
            className="rounded-lg border-2 border-[#B42318] px-3 py-1 font-semibold hover:bg-white"
          >
            Reintentar
          </button>
        </div>
      )}

      <p role="status" aria-live="polite" className={aviso ? "mt-4 rounded-xl bg-[#EEEDFC] px-4 py-2 text-[14px] text-[#3730A3]" : "sr-only"}>
        {aviso}
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <UsuariosTabla
          usuarios={usuarios}
          cargando={cargando}
          seleccionadoId={seleccionado?.id ?? null}
          onSeleccionar={seleccionar}
          desde={desde}
          hasta={desde === 0 ? 0 : desde + usuarios.length - 1}
          total={total}
          onAnterior={() => setPagina((p) => p - 1)}
          onSiguiente={() => setPagina((p) => p + 1)}
          puedeAnterior={!cargando && pagina > 1}
          puedeSiguiente={!cargando && pagina < totalPaginas}
        />
        <DetalleUsuario
          usuario={seleccionado}
          ahora={ahora}
          ocupado={ocupado}
          onVerPerfilCompleto={verPerfilCompleto}
          onRestablecerContrasena={restablecerContrasena}
          onCambiarSuspension={cambiarSuspension}
        />
      </div>

      {cambioEstado && (
        <CambiarEstadoModal
          usuario={cambioEstado}
          motivoMin={MOTIVO_MIN}
          motivoMax={MOTIVO_MAX}
          onConfirmar={(motivo) => confirmarCambioEstado(cambioEstado, motivo)}
          onCerrar={() => setCambioEstado(null)}
        />
      )}
    </div>
  );
}
