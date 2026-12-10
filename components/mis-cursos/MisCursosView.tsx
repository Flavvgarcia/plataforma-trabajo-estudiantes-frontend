"use client";

import { ArrowLeft, Clock, PlayCircle, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { listarCursos, textoNivel, verCurso, type CursoDetalle, type CursoResumen } from "./cursosService";

function minutos(n: number | null): string | null {
  if (!n) return null;
  return n >= 60 ? `${Math.floor(n / 60)} h ${n % 60 ? `${n % 60} min` : ""}`.trim() : `${n} min`;
}

function AvisoIa() {
  return (
    <p role="note" className="rounded-xl border border-[#B45309] bg-[#FFF3DC] p-3 text-[13px] leading-relaxed text-[#5C3600]">
      <strong className="mr-1 font-bold">Generado por IA.</strong>
      El contenido lo prepara el servicio de cursos con IA y lo revisa el equipo de Talented. Si encuentras un error,
      avísale a un administrador.
    </p>
  );
}

function Catalogo({ onAbrir }: { onAbrir: (id: string) => void }) {
  const [cursos, setCursos] = useState<CursoResumen[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const control = new AbortController();
    listarCursos(control.signal)
      .then((lista) => {
        setCursos(lista);
        setError(null);
      })
      .catch((e: unknown) => {
        if (!control.signal.aborted) setError(e instanceof Error ? e.message : "No se pudieron cargar los cursos.");
      });
    return () => control.abort();
  }, [intento]);

  const filtrados = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!cursos) return [];
    return t ? cursos.filter((c) => `${c.titulo} ${c.habilidad} ${c.descripcion ?? ""}`.toLowerCase().includes(t)) : cursos;
  }, [cursos, q]);

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#12122B] sm:text-3xl">Mis cursos</h1>
          <p className="mt-1 text-sm text-[#4A4A68]">
            Cursos cortos para cerrar tus brechas. Al aprobar la evaluación recibes una insignia verificable.
          </p>
        </div>
        <label className="relative block w-full sm:w-72">
          <span className="sr-only">Buscar curso</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4A4A68]" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por curso o habilidad"
            className="min-h-11 w-full rounded-full border border-[#E4E3F1] bg-white pr-4 pl-9 text-sm focus:border-[#3730A3] focus:outline-none"
          />
        </label>
      </header>

      <div className="mt-4">
        <AvisoIa />
      </div>

      {error ? (
        <div role="alert" className="mt-6 rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-5 text-sm text-[#7A271A]">
          <p className="font-semibold">{error}</p>
          <button type="button" onClick={() => setIntento((n) => n + 1)} className="mt-2 font-semibold text-[#3730A3] underline">
            Reintentar
          </button>
        </div>
      ) : cursos === null ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl border border-[#E4E3F1] bg-white" />
          ))}
        </div>
      ) : filtrados.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-[#E4E3F1] bg-white p-6 text-sm text-[#4A4A68]">
          {cursos.length === 0 ? "Todavía no hay cursos disponibles." : "No hay cursos con esa búsqueda."}
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((c) => (
            <li key={c.idExterno}>
              <button
                type="button"
                onClick={() => onAbrir(c.idExterno)}
                className="flex h-full w-full flex-col rounded-2xl border border-[#E4E3F1] bg-white p-5 text-left transition hover:border-[#3730A3]/50 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
              >
                <span className="w-fit rounded-full bg-[#EEEDFC] px-2.5 py-0.5 text-xs font-semibold text-[#3730A3]">
                  {c.habilidad} · {textoNivel(c.nivel)}
                </span>
                <span className="mt-2 text-base font-bold text-[#12122B]">{c.titulo}</span>
                {c.descripcion && <span className="mt-1 line-clamp-2 text-sm text-[#4A4A68]">{c.descripcion}</span>}
                <span className="mt-auto flex flex-wrap items-center gap-3 pt-4 text-xs text-[#6B6A8A]">
                  <span>{c.numLecciones === 1 ? "1 lección" : `${c.numLecciones} lecciones`}</span>
                  {minutos(c.duracionTotalMin) && (
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} aria-hidden="true" />
                      {minutos(c.duracionTotalMin)}
                    </span>
                  )}
                  {c.tieneVideo && (
                    <span className="inline-flex items-center gap-1">
                      <PlayCircle size={13} aria-hidden="true" />
                      Con video
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Detalle({ id, onVolver }: { id: string; onVolver: () => void }) {
  const [curso, setCurso] = useState<CursoDetalle | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [actual, setActual] = useState<number>(-1);

  useEffect(() => {
    const control = new AbortController();
    verCurso(id, control.signal)
      .then((c) => {
        setCurso(c);
        // -1 = video principal; si no hay, la primera lección con video.
        setActual(c?.videoEmbedUrl ? -1 : Math.max(0, c?.lecciones.findIndex((l) => l.embedUrl) ?? 0));
      })
      .catch((e: unknown) => {
        if (!control.signal.aborted) setError(e instanceof Error ? e.message : "No se pudo cargar el curso.");
      });
    return () => control.abort();
  }, [id]);

  const volver = (
    <button type="button" onClick={onVolver} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[#3730A3] hover:underline">
      <ArrowLeft size={16} aria-hidden="true" />
      Todos los cursos
    </button>
  );

  if (error) {
    return (
      <>
        {volver}
        <p role="alert" className="mt-4 rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-5 text-sm text-[#7A271A]">
          {error}
        </p>
      </>
    );
  }
  if (curso === undefined) {
    return <div className="h-64 animate-pulse rounded-2xl bg-white" aria-busy="true" />;
  }
  if (curso === null) {
    return (
      <>
        {volver}
        <p className="mt-4 rounded-2xl border border-[#E4E3F1] bg-white p-6 text-sm text-[#4A4A68]">
          Este curso no existe o ya no está disponible.
        </p>
      </>
    );
  }

  const leccion = actual >= 0 ? curso.lecciones[actual] : null;
  const embed = leccion ? leccion.embedUrl : curso.videoEmbedUrl;
  const tituloVideo = leccion ? leccion.titulo : `${curso.titulo}: introducción`;

  return (
    <>
      {volver}
      <div className="mt-2 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="curso-titulo">
          <span className="rounded-full bg-[#EEEDFC] px-2.5 py-0.5 text-xs font-semibold text-[#3730A3]">
            {curso.habilidad} · {textoNivel(curso.nivel)}
          </span>
          <h1 id="curso-titulo" className="mt-2 text-2xl font-bold tracking-tight text-[#12122B] sm:text-3xl">
            {curso.titulo}
          </h1>
          {curso.descripcion && <p className="mt-1 text-sm text-[#4A4A68]">{curso.descripcion}</p>}

          <div className="mt-4 overflow-hidden rounded-2xl border border-[#E4E3F1] bg-black">
            {embed ? (
              <iframe
                key={embed}
                src={embed}
                title={tituloVideo}
                className="aspect-video w-full"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                loading="lazy"
              />
            ) : (
              <div className="grid aspect-video place-items-center bg-[#F7F6FC] p-6 text-center text-sm text-[#4A4A68]">
                Esta lección no tiene video: es una actividad práctica. Sigue las instrucciones del curso.
              </div>
            )}
          </div>
          <p className="mt-2 text-sm font-semibold text-[#12122B]">{tituloVideo}</p>

          <div className="mt-5 rounded-2xl border border-[#E4E3F1] bg-white p-4 text-sm text-[#12122B]">
            <p className="flex items-center gap-1.5 font-bold">
              <Sparkles size={16} aria-hidden="true" className="text-[#3730A3]" />
              Insignia de {curso.habilidad}
            </p>
            <p className="mt-1 text-[#4A4A68]">
              Al terminar, presenta la evaluación del curso. Con {curso.calificacionMinima} % o más recibes la insignia y
              tu perfil acredita {curso.habilidad} en {textoNivel(curso.nivel).toLowerCase()}. La verás en{" "}
              <Link href="/mis-insignias" className="font-semibold text-[#3730A3] underline">
                Mis insignias
              </Link>
              .
            </p>
          </div>
          {curso.generadoPorIa && (
            <div className="mt-4">
              <AvisoIa />
            </div>
          )}
        </section>

        <aside aria-label="Lecciones" className="rounded-2xl border border-[#E4E3F1] bg-white p-4">
          <h2 className="font-bold text-[#12122B]">Contenido</h2>
          {minutos(curso.duracionTotalMin) && <p className="text-xs text-[#6B6A8A]">{minutos(curso.duracionTotalMin)} en total</p>}
          <ol className="mt-3 grid gap-1.5">
            {curso.videoEmbedUrl && (
              <li>
                <button
                  type="button"
                  aria-current={actual === -1 ? "true" : undefined}
                  onClick={() => setActual(-1)}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-[#F7F6FC] aria-[current=true]:bg-[#EEEDFC] aria-[current=true]:font-bold aria-[current=true]:text-[#3730A3]"
                >
                  <PlayCircle size={16} aria-hidden="true" />
                  Introducción
                </button>
              </li>
            )}
            {curso.lecciones.map((l, i) => (
              <li key={`${i}-${l.titulo}`}>
                <button
                  type="button"
                  aria-current={actual === i ? "true" : undefined}
                  onClick={() => setActual(i)}
                  className="flex w-full items-start gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-[#F7F6FC] aria-[current=true]:bg-[#EEEDFC] aria-[current=true]:font-bold aria-[current=true]:text-[#3730A3]"
                >
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#F7F6FC] text-[11px] font-bold">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    {l.titulo}
                    <span className="block text-xs font-normal text-[#6B6A8A]">
                      {[l.embedUrl ? "Video" : "Actividad", minutos(l.duracionMin)].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </>
  );
}

/** Catálogo de cursos y, con `?curso=<id>`, el curso con su video y lecciones. */
export function MisCursosView() {
  const params = useSearchParams();
  const router = useRouter();
  const curso = params.get("curso");

  return (
    <div className="mx-auto w-full max-w-6xl py-2 text-[#12122B]">
      {curso ? (
        <Detalle id={curso} onVolver={() => router.push("/mis-cursos")} />
      ) : (
        <Catalogo onAbrir={(id) => router.push(`/mis-cursos?curso=${encodeURIComponent(id)}`)} />
      )}
    </div>
  );
}
