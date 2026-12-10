"use client";

import { ArrowLeft, BadgeCheck } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { statusLabels, statusStyles } from "./CandidatosView";
import { cambiarSeguimiento, iniciales, verCandidato, type EstadoSeguimiento, type PerfilCandidato } from "./candidatosService";

const tarjeta = "rounded-2xl border border-[#E4E3F1] bg-white p-5";
const NIVEL: Record<"bajo" | "medio" | "alto", string> = { bajo: "Bajo", medio: "Medio", alto: "Alto" };

function periodo(inicio: string | null, fin: string | null, enCurso = false): string {
  const f = (d: string | null) =>
    d ? new Date(d).toLocaleDateString("es-MX", { month: "short", year: "numeric", timeZone: "UTC" }) : "";
  if (!inicio) return "";
  return `${f(inicio)} – ${enCurso || !fin ? "actual" : f(fin)}`;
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

  const volver = (
    <Link href="/empresa/candidatos" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[#3730A3] hover:underline">
      <ArrowLeft size={16} aria-hidden="true" />
      Candidatos
    </Link>
  );

  if (!vacanteId || error) {
    return (
      <div className="text-[#12122B]">
        {volver}
        <p role="alert" className="mt-4 rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-5 text-sm text-[#7A271A]">
          {error ?? "Abre el perfil desde la lista de candidatos."}
        </p>
      </div>
    );
  }
  if (!perfil) return <div className="h-64 animate-pulse rounded-2xl bg-white" aria-busy="true" />;

  const c = perfil.coincidencia;
  const da = perfil.datosAcademicos;

  return (
    <div className="text-[#12122B]">
      {volver}
      <header className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-14 place-items-center rounded-full bg-[#EEEDFC] text-lg font-bold text-[#3730A3]">
            {iniciales(perfil.nombre)}
          </span>
          <div>
            <h1 className="text-2xl font-bold [font-family:var(--font-talented-grotesk),Arial,sans-serif]">{perfil.nombre}</h1>
            <p className="text-sm text-[#4A4A68]">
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
                perfil.seguimiento === s ? `border-transparent ${statusStyles[s]}` : "border-[#E4E3F1] bg-white text-[#4A4A68]"
              }`}
            >
              {statusLabels[s]}
            </button>
          ))}
        </div>
      </header>
      <p role="status" className="mt-3 rounded-xl bg-[#EEEDFC] px-4 py-2 text-[13px] text-[#3730A3] empty:hidden">
        {aviso}
      </p>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid gap-5">
          <section className={tarjeta} aria-labelledby="resumen-h">
            <h2 id="resumen-h" className="font-bold">Resumen</h2>
            <div className="mt-2">
              {perfil.resumen ? <p className="text-sm whitespace-pre-line text-[#4A4A68]">{perfil.resumen}</p> : <Privado que="un resumen" />}
            </div>
          </section>

          <section className={tarjeta} aria-labelledby="exp-h">
            <h2 id="exp-h" className="font-bold">Experiencia</h2>
            <div className="mt-2">
              {perfil.experiencias === null ? (
                <Privado que="su experiencia" />
              ) : perfil.experiencias.length === 0 ? (
                <p className="text-sm text-[#6B6A8A]">Sin experiencia registrada.</p>
              ) : (
                <ul className="grid gap-3">
                  {perfil.experiencias.map((e) => (
                    <li key={e.id} className="text-sm">
                      <p className="font-semibold">{[e.puesto, e.organizacion].filter(Boolean).join(" · ")}</p>
                      <p className="text-xs text-[#6B6A8A]">{[e.tipo?.replace(/_/g, " "), periodo(e.fecha_inicio, e.fecha_fin)].filter(Boolean).join(" · ")}</p>
                      {e.descripcion && <p className="mt-1 text-[#4A4A68]">{e.descripcion}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className={tarjeta} aria-labelledby="est-h">
            <h2 id="est-h" className="font-bold">Estudios</h2>
            <div className="mt-2">
              {perfil.estudios === null ? (
                <Privado que="sus estudios" />
              ) : (
                <ul className="grid gap-2 text-sm">
                  {perfil.estudios.map((e) => (
                    <li key={e.id}>
                      <p className="font-semibold">{[e.titulo, e.institucion].filter(Boolean).join(" · ")}</p>
                      <p className="text-xs text-[#6B6A8A]">{periodo(e.fecha_inicio, e.fecha_fin, e.en_curso)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className={tarjeta} aria-labelledby="hab-h">
            <h2 id="hab-h" className="font-bold">Habilidades e idiomas</h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {perfil.habilidades === null ? (
                <Privado que="sus habilidades" />
              ) : (
                perfil.habilidades.map((h) => (
                  <span key={h.nombre} className="rounded-full bg-[#EEEDFC] px-3 py-1 text-xs font-semibold text-[#3730A3]">
                    {h.nombre}
                    {h.nivel_texto ? ` · ${h.nivel_texto}` : ""}
                  </span>
                ))
              )}
              {perfil.idiomas?.map((h) => (
                <span key={h.nombre} className="rounded-full bg-[#F7F6FC] px-3 py-1 text-xs font-semibold text-[#12122B]">
                  {h.nombre}
                  {h.nivel_texto ? ` · ${h.nivel_texto}` : ""}
                </span>
              ))}
            </div>
          </section>
        </div>

        <aside className="grid gap-5">
          <section className={tarjeta} aria-labelledby="match-h">
            <h2 id="match-h" className="font-bold">Coincidencia con {perfil.vacante}</h2>
            <p className="mt-1 text-3xl font-extrabold text-[#3730A3]">{Math.round(c.porcentaje)} %</p>
            {c.explicacion && <p className="text-sm text-[#4A4A68]">{c.explicacion}</p>}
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
            <h2 id="ins-h" className="font-bold">Insignias</h2>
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
                          className="block text-xs text-[#3730A3] underline"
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
            <h2 id="bf-h" className="font-bold">Autoconocimiento (Big Five)</h2>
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
