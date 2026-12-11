"use client";

import { FilasEsqueleto } from "@/components/ui/FilasEsqueleto";
import { BadgeCheck, Search } from "lucide-react";
import { useEffect, useState } from "react";
import {
  cambiarEstadoEmpresa,
  cambiarVerificacion,
  listarEmpresasAdmin,
  type EmpresaAdmin,
  type EstadoEmpresa,
} from "./empresasAdminService";

type Filtro = "todas" | EstadoEmpresa;
type Accion = { empresa: EmpresaAdmin; tipo: "suspender" | "reactivar" | "verificar" | "quitar_verificacion" };

const FILTROS: { value: Filtro; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "activa", label: "Activas" },
  { value: "suspendida", label: "Suspendidas" },
];

const TEXTO_ACCION: Record<Accion["tipo"], { titulo: string; boton: string; ayuda: string }> = {
  suspender: {
    titulo: "Suspender empresa",
    boton: "Suspender",
    ayuda: "Sus vacantes dejan de mostrarse y no podrá publicar ni editar hasta que la reactives.",
  },
  reactivar: { titulo: "Reactivar empresa", boton: "Reactivar", ayuda: "Sus vacantes vigentes vuelven a mostrarse." },
  verificar: {
    titulo: "Verificar empresa",
    boton: "Verificar",
    ayuda: "Se muestra la insignia de empresa verificada en el directorio y en sus vacantes.",
  },
  quitar_verificacion: { titulo: "Quitar verificación", boton: "Quitar", ayuda: "Deja de mostrarse la insignia de verificada." },
};

const MOTIVO_MIN = 5;

export function EmpresasAdminView() {
  const [empresas, setEmpresas] = useState<EmpresaAdmin[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [query, setQuery] = useState("");
  const [qDiferida, setQDiferida] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);
  const [accion, setAccion] = useState<Accion | null>(null);
  const [motivo, setMotivo] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    const t = window.setTimeout(() => setQDiferida(query), 400);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    const control = new AbortController();
    listarEmpresasAdmin({ estado: filtro === "todas" ? undefined : filtro, q: qDiferida }, 1, control.signal)
      .then((data) => {
        setEmpresas(data.empresas);
        setTotal(data.total);
        setPagina(1);
        setError(null);
      })
      .catch((e: unknown) => {
        if (!control.signal.aborted) setError(e instanceof Error ? e.message : "No se pudieron cargar las empresas.");
      })
      .finally(() => {
        if (!control.signal.aborted) setCargando(false);
      });
    return () => control.abort();
  }, [filtro, qDiferida, recarga]);

  async function cargarMas() {
    try {
      const data = await listarEmpresasAdmin(
        { estado: filtro === "todas" ? undefined : filtro, q: qDiferida },
        pagina + 1
      );
      setEmpresas((prev) => [...prev, ...data.empresas]);
      setPagina((p) => p + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar más empresas.");
    }
  }

  async function confirmar() {
    if (!accion) return;
    if (motivo.trim().length < MOTIVO_MIN) {
      setErrorAccion(`Escribe un motivo de al menos ${MOTIVO_MIN} caracteres; queda en la bitácora.`);
      return;
    }
    setGuardando(true);
    try {
      const { empresa, tipo } = accion;
      const actualizada =
        tipo === "suspender" || tipo === "reactivar"
          ? await cambiarEstadoEmpresa(empresa.id, tipo === "suspender" ? "suspendida" : "activa", motivo)
          : await cambiarVerificacion(empresa.id, tipo === "verificar", motivo);
      setEmpresas((prev) => prev.map((e) => (e.id === actualizada.id ? actualizada : e)));
      setAviso(`${TEXTO_ACCION[tipo].titulo}: ${empresa.nombre}.`);
      setAccion(null);
      setMotivo("");
      setErrorAccion("");
    } catch (e) {
      setErrorAccion(e instanceof Error ? e.message : "No se pudo completar la acción.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div lang="es" className="mx-auto w-full max-w-6xl text-tinta">
      <header className="mb-4">
        <h1 className="text-[24px] leading-tight font-bold tracking-tight sm:text-[28px]">Empresas</h1>
        <p className="mt-1 text-sm text-pizarra">Verifica empresas y suspende las que incumplan las reglas.</p>
      </header>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
          {FILTROS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filtro === f.value}
              onClick={() => setFiltro(f.value)}
              className="rounded-xl border border-linea bg-white px-3 py-1.5 text-sm font-medium text-pizarra hover:bg-tinte aria-pressed:border-marca aria-pressed:bg-marca aria-pressed:text-white"
            >
              {f.label}
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Buscar empresa</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pizarra" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre..."
            className="w-full rounded-xl border border-linea bg-white py-2 pr-3 pl-9 text-sm placeholder:text-[#6B6A8A] focus:border-marca focus:outline-none"
          />
        </label>
      </div>

      <p role="status" className="mb-4 rounded-xl bg-tinte px-3.5 py-2 text-sm font-medium text-marca empty:hidden">
        {aviso}
      </p>

      {accion && (
        <section
          role="dialog"
          aria-labelledby="accion-empresa-titulo"
          className="mb-4 rounded-2xl border border-marca bg-white p-4"
        >
          <h2 id="accion-empresa-titulo" className="font-bold">
            {TEXTO_ACCION[accion.tipo].titulo}: {accion.empresa.nombre}
          </h2>
          <p className="mt-1 text-sm text-pizarra">{TEXTO_ACCION[accion.tipo].ayuda}</p>
          <label htmlFor="motivo-empresa" className="mt-3 block text-sm font-semibold">
            Motivo
          </label>
          <textarea
            id="motivo-empresa"
            rows={2}
            maxLength={500}
            value={motivo}
            onChange={(e) => {
              setMotivo(e.target.value);
              setErrorAccion("");
            }}
            className="mt-1 w-full rounded-xl border border-linea bg-fondo p-2.5 text-sm focus:border-marca focus:outline-none"
          />
          {errorAccion && (
            <p role="alert" className="mt-1 text-xs font-semibold text-[#B42318]">
              {errorAccion}
            </p>
          )}
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={guardando}
              onClick={confirmar}
              className="rounded-xl bg-marca px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {guardando ? "Guardando…" : TEXTO_ACCION[accion.tipo].boton}
            </button>
            <button
              type="button"
              onClick={() => {
                setAccion(null);
                setMotivo("");
                setErrorAccion("");
              }}
              className="rounded-xl border border-linea bg-white px-4 py-2 text-sm font-semibold"
            >
              Cancelar
            </button>
          </div>
        </section>
      )}

      <section aria-label="Listado de empresas" className="overflow-hidden rounded-2xl border border-linea bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-linea text-xs font-semibold text-pizarra">
                <th scope="col" className="px-4 py-3">Empresa</th>
                <th scope="col" className="px-3 py-3">Estado</th>
                <th scope="col" className="px-3 py-3">Vacantes</th>
                <th scope="col" className="px-3 py-3">Reseñas</th>
                <th scope="col" className="px-3 py-3">Reportes</th>
                <th scope="col" className="px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEBF6]">
              {empresas.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3">
                    <p className="flex items-center gap-1 font-bold">
                      {e.nombre}
                      {e.verificada && <BadgeCheck className="h-4 w-4 text-marca" aria-label="Verificada" />}
                    </p>
                    <p className="text-xs text-[#6B6A8A]">
                      {[e.ubicacion, e.sector?.replace(/_/g, " ")].filter(Boolean).join(" · ") || "Sin datos"} ·{" "}
                      {e.miembros} {e.miembros === 1 ? "miembro" : "miembros"}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        e.estado === "activa" ? "bg-[#EEF8F0] text-[#15803D]" : "bg-[#FEF2F2] text-[#B42318]"
                      }`}
                    >
                      {e.estado === "activa" ? "Activa" : "Suspendida"}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    {e.vacantesVigentes} de {e.vacantesTotales}
                  </td>
                  <td className="px-3 py-3">{e.resenas}</td>
                  <td className={`px-3 py-3 ${e.reportesPendientes > 0 ? "font-bold text-[#B42318]" : ""}`}>
                    {e.reportesPendientes}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setAccion({ empresa: e, tipo: e.verificada ? "quitar_verificacion" : "verificar" })}
                        className="rounded-xl border border-marca px-3 py-1 text-xs font-semibold text-marca hover:bg-tinte"
                      >
                        {e.verificada ? "Quitar verificación" : "Verificar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAccion({ empresa: e, tipo: e.estado === "activa" ? "suspender" : "reactivar" })}
                        className={`rounded-xl border px-3 py-1 text-xs font-semibold ${
                          e.estado === "activa"
                            ? "border-[#FECACA] bg-[#FEF2F2] text-[#B42318]"
                            : "border-[#BBF7D0] bg-[#EEF8F0] text-[#15803D]"
                        }`}
                      >
                        {e.estado === "activa" ? "Suspender" : "Reactivar"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {cargando && empresas.length === 0 && (
                <FilasEsqueleto anchos={["w-40", "w-24", "w-20", "w-16", "w-20", "w-28"]} filas={4} celda="px-4 py-4" />
              )}
              {!cargando && empresas.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-pizarra">
                    {error ?? "No hay empresas con ese filtro."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[#ECEBF6] px-4 py-3 text-xs text-pizarra">
          <span>{cargando ? <span aria-label="Cargando" className="esqueleto inline-block h-3 w-28 rounded-full align-middle" /> : `Mostrando ${empresas.length} de ${total}`}</span>
          {error && empresas.length > 0 && <span role="alert" className="text-[#B42318]">{error}</span>}
          {empresas.length < total && (
            <button
              type="button"
              onClick={cargarMas}
              className="rounded-xl border border-marca bg-white px-3 py-1 font-semibold text-marca"
            >
              Cargar más
            </button>
          )}
          {error && empresas.length === 0 && (
            <button type="button" onClick={() => setRecarga((n) => n + 1)} className="font-semibold text-marca">
              Reintentar
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
