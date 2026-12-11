"use client";

import { Clock, PlayCircle, Search, Sparkles } from "lucide-react";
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
          <h1 className="text-2xl font-bold tracking-tight text-tinta sm:text-3xl">Mis cursos</h1>
          <p className="mt-1 text-sm text-pizarra">
            Cursos cortos para cerrar tus brechas. Al aprobar la evaluación recibes una insignia verificable.
          </p>
        </div>
        <label className="relative block w-full sm:w-72">
          <span className="sr-only">Buscar curso</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pizarra" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por curso o habilidad"
            className="min-h-11 w-full rounded-full border border-linea bg-white pr-4 pl-9 text-sm focus:border-marca focus:outline-none"
          />
        </label>
      </header>

      <div className="mt-4">
        <AvisoIa />
      </div>

      {error ? (
        <div role="alert" className="mt-6 rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-5 text-sm text-[#7A271A]">
          <p className="font-semibold">{error}</p>
          <button type="button" onClick={() => setIntento((n) => n + 1)} className="mt-2 font-semibold text-marca underline">
            Reintentar
          </button>
        </div>
      ) : cursos === null ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          <span className="sr-only" role="status">Cargando cursos…</span>
          {[0, 1, 2].map((i) => (
            <CursoEsqueleto key={i} />
          ))}
        </div>
      ) : filtrados.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-linea bg-white p-6 text-sm text-pizarra">
          {cursos.length === 0 ? "Todavía no hay cursos disponibles." : "No hay cursos con esa búsqueda."}
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((c) => (
            <li key={c.idExterno}>
              <button
                type="button"
                onClick={() => onAbrir(c.idExterno)}
                className="flex h-full w-full flex-col rounded-2xl border border-linea bg-white p-5 text-left transition hover:border-marca/50 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca"
              >
                <span className="w-fit rounded-full bg-tinte px-2.5 py-0.5 text-xs font-semibold text-marca">
                  {c.habilidad} · {textoNivel(c.nivel)}
                </span>
                <span className="mt-2.5 text-base font-bold leading-snug text-tinta">{c.titulo}</span>
                {c.descripcion && <span className="mt-1 line-clamp-2 text-sm text-pizarra">{c.descripcion}</span>}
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

function CursoEsqueleto() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col rounded-2xl border border-linea bg-white p-5">
      <div className="esqueleto h-5 w-28 rounded-full" />
      <div className="esqueleto mt-3 h-4 w-3/4 rounded-full" />
      <div className="esqueleto mt-2.5 h-3 w-full rounded-full" />
      <div className="esqueleto mt-2 h-3 w-2/3 rounded-full" />
      <div className="mt-6 flex gap-3">
        <div className="esqueleto h-3 w-16 rounded-full" />
        <div className="esqueleto h-3 w-14 rounded-full" />
      </div>
    </div>
  );
}

function DetalleEsqueleto() {
  return (
    <div aria-busy="true" className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <span className="sr-only" role="status">Cargando el curso…</span>
      <div aria-hidden="true">
        <div className="esqueleto h-5 w-32 rounded-full" />
        <div className="esqueleto mt-3 h-7 w-2/3 rounded-lg" />
        <div className="esqueleto mt-2.5 h-3.5 w-4/5 rounded-full" />
        <div className="esqueleto mt-4 aspect-video w-full rounded-2xl" />
        <div className="esqueleto mt-5 h-20 w-full rounded-2xl" />
      </div>
      <div aria-hidden="true" className="rounded-2xl border border-linea bg-white p-4">
        <div className="esqueleto h-4 w-24 rounded-full" />
        <div className="esqueleto mt-2 h-3 w-20 rounded-full" />
        <div className="mt-4 space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex gap-2">
              <div className="esqueleto size-5 shrink-0 rounded-full" />
              <div className="flex-1">
                <div className="esqueleto h-3.5 w-4/5 rounded-full" />
                <div className="esqueleto mt-1.5 h-2.5 w-1/3 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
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

  // Solo para recuperarse de un error; el regreso normal es el «Regresar» del menú.
  const verTodos = (
    <button type="button" onClick={onVolver} className="mt-3 text-sm font-bold text-marca hover:underline">
      Ver todos los cursos
    </button>
  );

  if (error) {
    return (
      <div role="alert" className="rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-5 text-sm text-[#7A271A]">
        <p>{error}</p>
        {verTodos}
      </div>
    );
  }
  if (curso === undefined) {
    return <DetalleEsqueleto />;
  }
  if (curso === null) {
    return (
      <div className="rounded-2xl border border-linea bg-white p-6 text-sm text-pizarra">
        <p>Este curso no existe o ya no está disponible.</p>
        {verTodos}
      </div>
    );
  }

  const leccion = actual >= 0 ? curso.lecciones[actual] : null;
  const embed = leccion ? leccion.embedUrl : curso.videoEmbedUrl;
  const tituloVideo = leccion ? leccion.titulo : `${curso.titulo}: introducción`;

  return (
    <>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="curso-titulo">
          <span className="rounded-full bg-tinte px-2.5 py-0.5 text-xs font-semibold text-marca">
            {curso.habilidad} · {textoNivel(curso.nivel)}
          </span>
          <h1 id="curso-titulo" className="mt-2 text-2xl font-bold tracking-tight text-tinta sm:text-3xl">
            {curso.titulo}
          </h1>
          {curso.descripcion && <p className="mt-1 text-sm text-pizarra">{curso.descripcion}</p>}

          <div className="mt-4 overflow-hidden rounded-2xl border border-linea bg-black">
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
              <div className="grid aspect-video place-items-center bg-fondo p-6 text-center text-sm text-pizarra">
                Esta lección no tiene video: es una actividad práctica. Sigue las instrucciones del curso.
              </div>
            )}
          </div>
          <p className="mt-2 text-sm font-semibold text-tinta">{tituloVideo}</p>

          <div className="mt-5 rounded-2xl border border-linea bg-white p-4 text-sm text-tinta">
            <p className="flex items-center gap-1.5 font-bold">
              <Sparkles size={16} aria-hidden="true" className="text-marca" />
              Insignia de {curso.habilidad}
            </p>
            <p className="mt-1 text-pizarra">
              Al terminar, presenta la evaluación del curso. Con {curso.calificacionMinima} % o más recibes la insignia y
              tu perfil acredita {curso.habilidad} en {textoNivel(curso.nivel).toLowerCase()}. La verás en{" "}
              <Link href="/mis-insignias" className="font-semibold text-marca underline">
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

        <aside aria-label="Lecciones" className="rounded-2xl border border-linea bg-white p-4">
          <h2 className="text-base font-bold text-tinta">Contenido</h2>
          {minutos(curso.duracionTotalMin) && <p className="text-xs text-[#6B6A8A]">{minutos(curso.duracionTotalMin)} en total</p>}
          <ol className="mt-3 grid gap-1.5">
            {curso.videoEmbedUrl && (
              <li>
                <button
                  type="button"
                  aria-current={actual === -1 ? "true" : undefined}
                  onClick={() => setActual(-1)}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-fondo aria-[current=true]:bg-tinte aria-[current=true]:font-bold aria-[current=true]:text-marca"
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
                  className="flex w-full items-start gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-fondo aria-[current=true]:bg-tinte aria-[current=true]:font-bold aria-[current=true]:text-marca"
                >
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-fondo text-[11px] font-bold">{i + 1}</span>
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
    <div className="mx-auto w-full max-w-6xl py-2 text-tinta">
      {curso ? (
        <Detalle id={curso} onVolver={() => router.push("/mis-cursos")} />
      ) : (
        <Catalogo onAbrir={(id) => router.push(`/mis-cursos?curso=${encodeURIComponent(id)}`)} />
      )}
    </div>
  );
}
