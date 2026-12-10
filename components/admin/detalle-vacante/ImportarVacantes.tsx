"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { apiJson, cuerpoJson } from "@/lib/api";

type Fuente = "adzuna" | "jooble";

interface Resultado {
  fuente: string;
  recibidas: number;
  nuevas: number;
  actualizadas: number;
  descartadas: number;
  vencidas: number;
}

/** Importación manual de vacantes externas (Adzuna o Jooble) desde el panel del administrador. */
export function ImportarVacantes({ onImportadas }: { onImportadas: () => void }) {
  const [abierto, setAbierto] = useState(false);
  const [fuente, setFuente] = useState<Fuente>("adzuna");
  const [terminos, setTerminos] = useState("");
  const [paginas, setPaginas] = useState(1);
  const [trabajando, setTrabajando] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [error, setError] = useState("");

  async function importar() {
    setTrabajando(true);
    setError("");
    setResultado(null);
    const lista = terminos
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 10);
    try {
      const r = await apiJson<Resultado>(
        `/admin/importaciones/${fuente}`,
        cuerpoJson({ terminos: lista.length ? lista : null, paginas }),
        "No se pudo importar."
      );
      setResultado(r);
      onImportadas();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo importar.");
    } finally {
      setTrabajando(false);
    }
  }

  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#3730A3] bg-white px-3.5 py-2 text-sm font-semibold text-[#3730A3] hover:bg-[#EEEDFC]"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Importar vacantes
      </button>
    );
  }

  return (
    <section aria-labelledby="importar-titulo" className="w-full rounded-2xl border border-[#3730A3] bg-white p-4 text-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 id="importar-titulo" className="font-bold">
          Importar vacantes externas
        </h2>
        <button type="button" onClick={() => setAbierto(false)} className="font-semibold text-[#3730A3] hover:underline">
          Cerrar
        </button>
      </div>
      <p className="mt-1 text-[#4A4A68]">
        Trae vacantes de la fuente, descarta las que no son para estudiantes y marca como vencidas las que ya pasaron.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[auto_1fr_auto_auto] sm:items-end">
        <label className="grid gap-1 font-semibold">
          Fuente
          <select
            value={fuente}
            onChange={(e) => setFuente(e.target.value as Fuente)}
            className="min-h-10 rounded-xl border border-[#C7C5DF] bg-white px-3 font-normal"
          >
            <option value="adzuna">Adzuna</option>
            <option value="jooble">Jooble</option>
          </select>
        </label>
        <label className="grid gap-1 font-semibold">
          Términos (separados por coma)
          <input
            value={terminos}
            onChange={(e) => setTerminos(e.target.value)}
            placeholder="Vacío = los del .env del backend (p. ej. residencia, becario)"
            className="min-h-10 rounded-xl border border-[#C7C5DF] px-3 font-normal"
          />
        </label>
        <label className="grid gap-1 font-semibold">
          Páginas
          <input
            type="number"
            min={1}
            max={5}
            value={paginas}
            onChange={(e) => setPaginas(Math.min(5, Math.max(1, Number(e.target.value) || 1)))}
            className="min-h-10 w-20 rounded-xl border border-[#C7C5DF] px-3 font-normal"
          />
        </label>
        <button
          type="button"
          disabled={trabajando}
          onClick={importar}
          className="min-h-10 rounded-xl bg-[#3730A3] px-4 font-semibold text-white disabled:opacity-60"
        >
          {trabajando ? "Importando…" : "Importar"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 font-semibold text-[#B42318]">
          {error}
          {error.toLowerCase().includes("llaves") ? " (configúralas en el .env del backend y reinicia la API)." : ""}
        </p>
      )}
      {resultado && (
        <p role="status" className="mt-3 rounded-xl bg-[#EEF8F0] px-3 py-2 text-[#15803D]">
          {resultado.fuente}: {resultado.recibidas} recibidas · {resultado.nuevas} nuevas · {resultado.actualizadas}{" "}
          actualizadas · {resultado.descartadas} descartadas · {resultado.vencidas} marcadas como vencidas.
        </p>
      )}
    </section>
  );
}
