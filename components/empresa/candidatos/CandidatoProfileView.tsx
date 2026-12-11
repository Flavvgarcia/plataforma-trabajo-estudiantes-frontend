"use client";

import { BadgeCheck } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { porReciente, rangoFechas } from "@/components/mi-perfil/ui";
import { statusLabels, statusStyles } from "./CandidatosView";
import { ContactoCandidato } from "./ContactoCandidato";
import { cambiarSeguimiento, iniciales, verCandidato, type EstadoSeguimiento, type PerfilCandidato } from "./candidatosService";

const tarjeta = "rounded-2xl border border-linea bg-white p-5";
const NIVEL: Record<"bajo" | "medio" | "alto", string> = { bajo: "Bajo", medio: "Medio", alto: "Alto" };

function periodo(inicio: string | null, fin: string | null, enCurso = false): string {
  const f = (d: string | null) =>
    d ? new Date(d).toLocaleDateString("es-MX", { month: "short", year: "numeric", timeZone: "UTC" }) : "";
  if (!inicio) return "";
  return `${f(inicio)} – ${enCurso || !fin ? "actual" : f(fin)}`;
}

/** Muestra los primeros elementos y un botón para ver el resto. */
function ListaCorta<T>({ items, visibles = 3, nombre, render }: { items: T[]; visibles?: number; nombre: string; render: (item: T) => ReactNode }) {
  const [todo, setTodo] = useState(false);
  const mostrados = todo ? items : items.slice(0, visibles);
  return (
    <>
      <ul className="grid gap-3.5">{mostrados.map(render)}</ul>
      {items.length > visibles ? (
        <button type="button" onClick={() => setTodo((v) => !v)} aria-expanded={todo} className="mt-3 text-[13px] font-bold text-marca hover:underline">
          {todo ? "Mostrar menos" : `Mostrar ${items.length - visibles} ${nombre} más`}
        </button>
      ) : null}
    </>
  );
}

/** Texto largo recortado a tres líneas con «Ver más». */
function Recortado({ texto, lineas = "line-clamp-3" }: { texto: string; lineas?: string }) {
  const [abierto, setAbierto] = useState(false);
  const largo = texto.length > 180;
  return (
    <>
      <p className={`whitespace-pre-line text-pizarra ${largo && !abierto ? lineas : ""}`}>{texto}</p>
      {largo ? (
        <button type="button" onClick={() => setAbierto((v) => !v)} className="mt-0.5 text-[12.5px] font-bold text-marca hover:underline">
          {abierto ? "Ver menos" : "Ver más"}
        </button>
      ) : null}
    </>
  );
}

const CHIPS_VISIBLES = 12;

function Chips({ habilidades }: { habilidades: { nombre: string; nivel_texto?: string | null }[] }) {
  const [todas, setTodas] = useState(false);
  const mostradas = todas ? habilidades : habilidades.slice(0, CHIPS_VISIBLES);
  return (
    <>
      {mostradas.map((h) => (
        <span key={h.nombre} className="rounded-full bg-tinte px-3 py-1 text-xs font-semibold text-marca">
          {h.nombre}
          {h.nivel_texto ? ` · ${h.nivel_texto}` : ""}
        </span>
      ))}
      {habilidades.length > CHIPS_VISIBLES ? (
        <button type="button" onClick={() => setTodas((v) => !v)} className="rounded-full border border-dashed border-marca/50 px-3 py-1 text-xs font-bold text-marca hover:bg-tinte">
          {todas ? "Ver menos" : `+${habilidades.length - CHIPS_VISIBLES} más`}
        </button>
      ) : null}
    </>
  );
}

function Privado({ que }: { que: string }) {
  return <p className="text-sm text-[#6B6A8A]">El estudiante no comparte {que}.</p>;
}

export function CandidatoProfileView({ estudianteId }: { estudianteId: string }) {
  const params = useSearchParams();
  const vacanteId = params.get("vacante");
  const [perfil, setPerfil] = useState<PerfilCandidato | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    if (!vacanteId) return;
    verCandidato(estudianteId, vacanteId)
      .then(setPerfil)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "No se pudo cargar el candidato."));
  }, [estudianteId, vacanteId]);

  async function marcar(estado: EstadoSeguimiento) {
    if (!perfil) return;
    const previo = perfil.seguimiento;
    setPerfil({ ...perfil, seguimiento: estado });
    try {
      await cambiarSeguimiento(perfil.estudianteId, perfil.vacanteId, estado);
      setAviso(`Marcado como ${statusLabels[estado].toLowerCase()}.`);
    } catch (e) {
      setPerfil({ ...perfil, seguimiento: previo });
      setAviso(e instanceof Error ? e.message : "No se pudo guardar el seguimiento.");
    }
  }

  if (!vacanteId || error) {
    return (
      <div role="alert" className="rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-5 text-sm text-[#7A271A]">
        <p>{error ?? "Abre el perfil desde la lista de candidatos."}</p>
        <Link href="/empresa/candidatos" className="mt-2 inline-block font-bold text-marca underline">
          Ver candidatos
        </Link>
      </div>
    );
  }
  if (!perfil) return <CandidatoEsqueleto />;

  const c = perfil.coincidencia;
  const da = perfil.datosAcademicos;

  return (
    <div className="text-tinta">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-14 place-items-center rounded-full bg-tinte text-lg font-bold text-marca">
            {iniciales(perfil.nombre)}
          </span>
          <div>
            <h1 className="text-2xl font-bold [font-family:var(--font-talented-grotesk),Arial,sans-serif]">{perfil.nombre}</h1>
            <p className="text-sm text-pizarra">
              {da ? [da.carrera, da.institucion].filter(Boolean).join(" · ") : "Datos académicos privados"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Seguimiento">
          {(Object.keys(statusLabels) as EstadoSeguimiento[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={perfil.seguimiento === s}
              onClick={() => marcar(s)}
              className={`min-h-10 rounded-xl border-2 px-3 text-sm font-bold ${
                perfil.seguimiento === s ? `border-transparent ${statusStyles[s]}` : "border-linea bg-white text-pizarra"
              }`}
            >
              {statusLabels[s]}
            </button>
          ))}
        </div>
      </header>
      <p role="status" className="mt-3 rounded-xl bg-tinte px-4 py-2 text-[13px] text-marca empty:hidden">
        {aviso}
      </p>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid gap-5">
          <section className={tarjeta} aria-labelledby="resumen-h">
            <h2 id="resumen-h" className="text-[16px] font-bold">Resumen</h2>
            <div className="mt-2">
              {perfil.resumen ? <div className="text-sm"><Recortado texto={perfil.resumen} lineas="line-clamp-4" /></div> : <Privado que="un resumen" />}
            </div>
          </section>

          <section className={tarjeta} aria-labelledby="exp-h">
            <h2 id="exp-h" className="text-[16px] font-bold">
              Experiencia{perfil.experiencias?.length ? <span className="font-normal text-pizarra"> ({perfil.experiencias.length})</span> : null}
            </h2>
            <div className="mt-2">
              {perfil.experiencias === null ? (
                <Privado que="su experiencia" />
              ) : perfil.experiencias.length === 0 ? (
                <p className="text-sm text-[#6B6A8A]">Sin experiencia registrada.</p>
              ) : (
                <ListaCorta
                  items={porReciente(perfil.experiencias)}
                  nombre="experiencias"
                  render={(e) => (
                    <li key={e.id} className="text-sm">
                      <p className="font-semibold">{[e.puesto, e.organizacion].filter(Boolean).join(" · ")}</p>
                      <p className="text-xs text-[#6B6A8A]">
                        {[e.tipo?.replace(/_/g, " "), rangoFechas(e.fecha_inicio, e.fecha_fin)].filter(Boolean).join(" · ")}
                      </p>
                      {e.descripcion && (
                        <div className="mt-1">
                          <Recortado texto={e.descripcion} lineas="line-clamp-2" />
                        </div>
                      )}
                    </li>
                  )}
                />
              )}
            </div>
          </section>

          <section className={tarjeta} aria-labelledby="est-h">
            <h2 id="est-h" className="text-[16px] font-bold">
              Estudios{perfil.estudios?.length ? <span className="font-normal text-pizarra"> ({perfil.estudios.length})</span> : null}
            </h2>
            <div className="mt-2">
              {perfil.estudios === null ? (
                <Privado que="sus estudios" />
              ) : (
                <ListaCorta
                  items={porReciente(perfil.estudios)}
                  nombre="estudios"
                  render={(e) => (
                    <li key={e.id} className="text-sm">
                      <p className="font-semibold">{[e.titulo, e.institucion].filter(Boolean).join(" · ")}</p>
                      <p className="text-xs text-[#6B6A8A]">{periodo(e.fecha_inicio, e.fecha_fin, e.en_curso)}</p>
                    </li>
                  )}
                />
              )}
            </div>
          </section>

          <section className={tarjeta} aria-labelledby="hab-h">
            <h2 id="hab-h" className="text-[16px] font-bold">Habilidades e idiomas</h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {perfil.habilidades === null ? (
                <Privado que="sus habilidades" />
              ) : (
                <Chips habilidades={perfil.habilidades} />
              )}
              {perfil.idiomas?.map((h) => (
                <span key={h.nombre} className="rounded-full bg-fondo px-3 py-1 text-xs font-semibold text-tinta">
                  {h.nombre}
                  {h.nivel_texto ? ` · ${h.nivel_texto}` : ""}
                </span>
              ))}
            </div>
          </section>
        </div>

        <aside className="grid gap-5">
          <ContactoCandidato
            perfil={perfil}
            onInvitado={(creadaEn) => {
              setPerfil({ ...perfil, invitacion: { creada_en: creadaEn, vista_en: null } });
              setAviso("Invitación enviada. La verá en Talented.");
            }}
          />
          <section className={tarjeta} aria-labelledby="match-h">
            <h2 id="match-h" className="text-[16px] font-bold">Coincidencia con {perfil.vacante}</h2>
            <p className="mt-1 text-3xl font-extrabold text-marca">{Math.round(c.porcentaje)} %</p>
            {c.explicacion && <p className="text-sm text-pizarra">{c.explicacion}</p>}
            {c.cumplidas.length > 0 && (
              <p className="mt-2 text-sm">
                <strong>Cumple:</strong> {c.cumplidas.join(", ")}
              </p>
            )}
            {c.brechas.length > 0 && (
              <p className="mt-1 text-sm">
                <strong>Le falta:</strong> {c.brechas.map((b) => `${b.nombre}${b.obligatoria ? " (obligatoria)" : ""}`).join(", ")}
              </p>
            )}
          </section>

          <section className={tarjeta} aria-labelledby="ins-h">
            <h2 id="ins-h" className="text-[16px] font-bold">Insignias</h2>
            <div className="mt-2">
              {perfil.insignias === null ? (
                <Privado que="sus insignias" />
              ) : perfil.insignias.length === 0 ? (
                <p className="text-sm text-[#6B6A8A]">Sin insignias públicas.</p>
              ) : (
                <ul className="grid gap-2 text-sm">
                  {perfil.insignias.map((i) => (
                    <li key={i.codigo_verificacion} className="flex items-start gap-2">
                      <BadgeCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[#15803D]" />
                      <span>
                        <span className="font-semibold">{i.habilidad}</span> · {i.resultado} %
                        <a
                          href={`/verificar/${i.codigo_verificacion}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-xs text-marca underline"
                        >
                          Verificar
                        </a>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className={tarjeta} aria-labelledby="bf-h">
            <h2 id="bf-h" className="text-[16px] font-bold">Autoconocimiento (Big Five)</h2>
            {perfil.bigFive ? (
              <>
                <ul className="mt-2 grid gap-1.5 text-sm">
                  {perfil.bigFive.map((r) => (
                    <li key={r.rasgo} className="flex justify-between">
                      <span>{r.rasgo}</span>
                      <span className="font-semibold">{NIVEL[r.nivel]}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-[#6B6A8A]">Orientativo; no es un diagnóstico ni afecta la coincidencia.</p>
              </>
            ) : (
              <p className="mt-2 text-sm text-[#6B6A8A]">El estudiante no comparte su resultado.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

/** Esqueleto con la forma del perfil del candidato, mientras carga. */
export function CandidatoEsqueleto() {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">Cargando el perfil…</span>
      <div aria-hidden="true">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="esqueleto size-14 rounded-full" />
            <div>
              <div className="esqueleto h-6 w-44 rounded-lg" />
              <div className="esqueleto mt-2 h-3.5 w-56 rounded-full" />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="esqueleto h-10 w-20 rounded-xl" />
            <div className="esqueleto h-10 w-24 rounded-xl" />
            <div className="esqueleto h-10 w-28 rounded-xl" />
          </div>
        </div>
        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="grid gap-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-2xl border border-linea bg-white p-5">
                <div className="esqueleto h-4 w-28 rounded-full" />
                <div className="esqueleto mt-3 h-3.5 w-full rounded-full" />
                <div className="esqueleto mt-2 h-3.5 w-4/5 rounded-full" />
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-linea bg-white p-5">
            <div className="esqueleto mx-auto size-20 rounded-full" />
            <div className="esqueleto mt-4 h-3.5 w-full rounded-full" />
            <div className="esqueleto mt-2 h-3.5 w-2/3 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
