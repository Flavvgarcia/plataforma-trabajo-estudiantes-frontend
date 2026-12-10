"use client";

import { CheckCircle2, Download, FileText, History, RefreshCw, Sparkles, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import type { CvArchivoItem, CvExtraidoResumen } from "./types";
import { BotonIcono, botonPrimario, botonSecundario, Confirmar, Modal } from "./ui";

export type EstadoCv = "idle" | "uploading" | "processing" | "completed" | "error";

interface Props {
  cvs: CvArchivoItem[];
  estado: EstadoCv;
  resumenExtraido: CvExtraidoResumen | null;
  errorAnalisis: string | null;
  hayDatosDelCv: boolean;
  datosRevisados: boolean;
  confirmando: boolean;
  descargandoId: string | null;
  borrandoId: string | null;
  disabled: boolean;
  onSubir: (archivo: File) => void;
  onAnalizar: () => void;
  onDescargar: (cv: CvArchivoItem) => void;
  onBorrar: (cv: CvArchivoItem) => Promise<void>;
  onConfirmarRevision: () => void;
}

const MAX_BYTES = 5 * 1024 * 1024;

function validar(archivo: File): string | null {
  if (!archivo.name.toLowerCase().endsWith(".pdf")) return "Solo se aceptan archivos PDF.";
  if (archivo.size === 0) return "El archivo está vacío.";
  if (archivo.size > MAX_BYTES) return "El archivo pesa más de 5 MB.";
  return null;
}

function peso(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  return kb < 1024 ? `${kb.toFixed(0)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

function fecha(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });
}

export function PanelCv(p: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [historial, setHistorial] = useState(false);
  const [aBorrar, setABorrar] = useState<CvArchivoItem | null>(null);

  const actual = p.cvs.find((c) => c.es_actual) ?? p.cvs[0] ?? null;
  const trabajando = p.estado === "uploading" || p.estado === "processing";

  const recibir = (files: FileList | null) => {
    if (p.disabled || trabajando || !files?.[0]) return;
    const fallo = validar(files[0]);
    setError(fallo);
    if (!fallo) p.onSubir(files[0]);
  };

  const elegir = () => input.current?.click();

  return (
    <section
      id="cv-panel"
      aria-labelledby="cv-titulo"
      onDragOver={(e) => {
        if (p.disabled) return;
        e.preventDefault();
        setArrastrando(true);
      }}
      onDragLeave={() => setArrastrando(false)}
      onDrop={(e) => {
        e.preventDefault();
        setArrastrando(false);
        recibir(e.dataTransfer.files);
      }}
      className={`rounded-3xl border bg-white p-4 lg:p-5 transition-colors ${
        arrastrando ? "border-marca border-dashed bg-tinte" : "border-linea"
      }`}
    >
      <input
        ref={input}
        type="file"
        accept=".pdf,application/pdf"
        className="sr-only"
        aria-label="Elegir CV en PDF"
        disabled={p.disabled || trabajando}
        onChange={(e) => {
          recibir(e.target.files);
          e.target.value = "";
        }}
      />

      <h2 id="cv-titulo" className="sr-only">Tu CV</h2>

      {actual ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tinte text-marca">
              <FileText size={22} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold text-tinta">{actual.nombre_original}</p>
              <p className="text-[12.5px] text-pizarra">
                CV actual · {peso(actual.tamano_bytes)}
                {actual.subido_en ? ` · subido el ${fecha(actual.subido_en)}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:shrink-0">
            <button type="button" disabled={p.disabled || trabajando} onClick={p.onAnalizar} className={`${botonSecundario} flex-1 sm:flex-none`}>
              <Sparkles size={15} aria-hidden="true" />
              {p.estado === "processing" ? "Analizando…" : "Analizar"}
            </button>
            <button type="button" disabled={p.disabled || trabajando} onClick={elegir} className={`${botonPrimario} flex-1 sm:flex-none`}>
              <RefreshCw size={15} aria-hidden="true" />
              {p.estado === "uploading" ? "Subiendo…" : "Reemplazar"}
            </button>
            <BotonIcono etiqueta={`Historial de CV (${p.cvs.length})`} onClick={() => setHistorial(true)} disabled={p.disabled}>
              <History size={18} aria-hidden="true" />
            </BotonIcono>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-4 text-center sm:flex-row sm:text-left">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-tinte text-marca">
            <Upload size={22} aria-hidden="true" />
          </span>
          <div className="flex-1">
            <p className="text-[15px] font-bold">Sube tu CV y llenamos tu perfil por ti</p>
            <p className="text-[13px] text-pizarra">Arrástralo aquí o elígelo. PDF de hasta 5 MB.</p>
          </div>
          <button type="button" disabled={p.disabled || trabajando} onClick={elegir} className={botonPrimario}>
            {p.estado === "uploading" ? "Subiendo…" : "Elegir PDF"}
          </button>
        </div>
      )}

      {trabajando ? (
        <div className="mt-4" role="status">
          <div className="h-1.5 overflow-hidden rounded-full bg-tinte">
            <div className={`h-full rounded-full bg-marca transition-all duration-700 ${p.estado === "uploading" ? "w-1/3" : "w-3/4"}`} />
          </div>
          <p className="mt-1.5 text-[12.5px] text-pizarra">
            {p.estado === "uploading" ? "Subiendo tu CV…" : "Leyendo tu CV para sacar estudios, experiencia, habilidades e idiomas…"}
          </p>
        </div>
      ) : null}

      {p.estado === "completed" && p.resumenExtraido ? (
        <p role="status" className="mt-3 flex items-center gap-2 rounded-xl bg-[#ECFDF3] px-3 py-2 text-[13px] text-[#05603A]">
          <CheckCircle2 size={16} aria-hidden="true" className="shrink-0" />
          Encontramos {p.resumenExtraido.experiencias} experiencias, {p.resumenExtraido.estudios} estudios,{" "}
          {p.resumenExtraido.habilidades} habilidades y {p.resumenExtraido.idiomas} idiomas.
        </p>
      ) : null}

      {p.estado === "error" || error ? (
        <p role="alert" className="mt-3 rounded-xl bg-[#FEF3F2] px-3 py-2 text-[13px] font-medium text-[#B42318]">
          {error ?? p.errorAnalisis ?? "No se pudo analizar el CV. Revisa que el PDF tenga texto seleccionable."}
        </p>
      ) : null}

      {p.hayDatosDelCv && !p.datosRevisados ? (
        <div className="mt-3 flex flex-col gap-2 rounded-2xl border border-[#F5D48A] bg-[#FFFAEB] px-4 py-3 sm:flex-row sm:items-center">
          <p className="flex-1 text-[13px] text-[#7A4B00]">
            <strong>Revisa lo que sacamos de tu CV.</strong> Está marcado como «Del CV»; corrige lo que no esté bien y confírmalo.
          </p>
          <button
            type="button"
            disabled={p.disabled || p.confirmando}
            onClick={p.onConfirmarRevision}
            className="min-h-[36px] shrink-0 rounded-xl bg-[#7A4B00] px-3.5 text-[13px] font-bold text-white hover:bg-[#5c3800] disabled:opacity-60 cursor-pointer"
          >
            {p.confirmando ? "Guardando…" : "Ya lo revisé"}
          </button>
        </div>
      ) : null}

      <Modal abierto={historial} onCerrar={() => setHistorial(false)} titulo="Tus CV" descripcion="El más reciente es el que se usa para tu perfil.">
        <ul className="divide-y divide-linea">
          {p.cvs.map((cv) => (
            <li key={cv.id} className="flex items-center gap-3 py-3">
              <FileText size={18} aria-hidden="true" className="shrink-0 text-pizarra" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold">
                  {cv.nombre_original}
                  {cv.es_actual ? <span className="ml-2 rounded-full bg-tinte px-2 py-0.5 text-[11px] text-marca">Actual</span> : null}
                </p>
                <p className="text-[12px] text-pizarra">{[peso(cv.tamano_bytes), fecha(cv.subido_en)].filter(Boolean).join(" · ")}</p>
              </div>
              <BotonIcono etiqueta={`Descargar ${cv.nombre_original}`} disabled={p.descargandoId === cv.id} onClick={() => p.onDescargar(cv)}>
                <Download size={17} aria-hidden="true" />
              </BotonIcono>
              <BotonIcono etiqueta={`Eliminar ${cv.nombre_original}`} peligro disabled={p.borrandoId === cv.id} onClick={() => setABorrar(cv)}>
                <Trash2 size={17} aria-hidden="true" />
              </BotonIcono>
            </li>
          ))}
        </ul>
      </Modal>

      <Confirmar
        abierto={Boolean(aBorrar)}
        titulo="¿Eliminar este CV?"
        mensaje={`Se borrará «${aBorrar?.nombre_original ?? ""}». Lo que ya está en tu perfil no cambia.`}
        ocupado={Boolean(aBorrar && p.borrandoId === aBorrar.id)}
        onCerrar={() => setABorrar(null)}
        onConfirmar={async () => {
          if (!aBorrar) return;
          await p.onBorrar(aBorrar);
          setABorrar(null);
          if (p.cvs.length <= 1) setHistorial(false);
        }}
      />
    </section>
  );
}
