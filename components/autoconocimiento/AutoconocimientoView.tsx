"use client";

import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  borrarEvaluacion,
  compartirEvaluacion,
  consentimientoTutor,
  darConsentimiento,
  enviarRespuestas,
  listarEvaluaciones,
  obtenerCuestionario,
  obtenerEstado,
  revocarConsentimiento,
  type Cuestionario,
  type EstadoAutoconocimiento,
  type Evaluacion,
  type Nivel,
} from "./autoconocimientoService";

const POR_PAGINA = 10;
const NIVEL: Record<Nivel, { texto: string; clase: string }> = {
  bajo: { texto: "Bajo", clase: "bg-[#FEF6EB] text-[#B45309]" },
  medio: { texto: "Medio", clase: "bg-tinte text-marca" },
  alto: { texto: "Alto", clase: "bg-[#E9F7EF] text-[#15803D]" },
};

const tarjeta = "rounded-2xl border border-linea bg-white p-5 sm:p-6";
const primario =
  "inline-flex min-h-11 items-center justify-center rounded-xl bg-marca px-5 text-sm font-semibold text-white hover:bg-marca-oscuro disabled:opacity-60";
const secundario =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-marca bg-white px-5 text-sm font-semibold text-marca hover:bg-tinte disabled:opacity-60";

function fecha(iso: string): string {
  return new Date(iso).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
}

function mensaje(e: unknown, porDefecto: string): string {
  return e instanceof Error ? e.message : porDefecto;
}

/** Pasos previos: fecha de nacimiento, consentimiento y, si es menor, autorización del tutor. */
function Requisitos({
  estado,
  onCambio,
}: {
  estado: EstadoAutoconocimiento;
  onCambio: (e: EstadoAutoconocimiento) => void;
}) {
  const [acepto, setAcepto] = useState(false);
  const [nombreTutor, setNombreTutor] = useState("");
  const [parentesco, setParentesco] = useState<"madre" | "padre" | "tutor_legal">("madre");
  const [autorizaTutor, setAutorizaTutor] = useState(false);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function ejecutar(accion: () => Promise<EstadoAutoconocimiento>) {
    setGuardando(true);
    setError("");
    try {
      onCambio(await accion());
    } catch (e) {
      setError(mensaje(e, "No se pudo guardar."));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section aria-labelledby="requisitos" className={tarjeta}>
      <h2 id="requisitos" className="text-lg font-bold text-tinta">
        Antes de empezar
      </h2>
      <p className="mt-1 text-sm text-pizarra">
        Tus respuestas de personalidad son datos sensibles. Solo tú ves tus puntajes; las empresas nunca ven tus respuestas.
      </p>

      {estado.faltaFechaNacimiento && (
        <div className="mt-4 rounded-xl bg-[#FFF8EB] p-4 text-sm">
          <p className="font-semibold">Falta tu fecha de nacimiento.</p>
          <p className="mt-1 text-pizarra">La necesitamos para saber si se requiere la autorización de tu madre, padre o tutor.</p>
          <Link href="/mi-perfil" className="mt-2 inline-block font-semibold text-marca underline">
            Agregarla en Mi perfil
          </Link>
        </div>
      )}

      {!estado.faltaFechaNacimiento && estado.faltaConsentimiento && (
        <div className="mt-4 rounded-xl bg-fondo p-4 text-sm">
          <label className="flex items-start gap-2.5">
            <input
              type="checkbox"
              checked={acepto}
              onChange={(e) => setAcepto(e.target.checked)}
              className="mt-0.5 size-4 accent-marca"
            />
            <span>
              Acepto que Talented guarde mis respuestas y resultados de personalidad como datos sensibles, con el único fin
              de mostrarme mi perfil. Puedo borrarlos o retirar este permiso cuando quiera.
            </span>
          </label>
          <button
            type="button"
            disabled={!acepto || guardando}
            onClick={() => ejecutar(darConsentimiento)}
            className={`${primario} mt-3`}
          >
            Dar mi consentimiento
          </button>
        </div>
      )}

      {!estado.faltaFechaNacimiento && !estado.faltaConsentimiento && estado.faltaTutor && (
        <form
          className="mt-4 grid gap-3 rounded-xl bg-fondo p-4 text-sm"
          onSubmit={(e) => {
            e.preventDefault();
            if (nombreTutor.trim().length < 5) {
              setError("Escribe el nombre completo de tu madre, padre o tutor.");
              return;
            }
            void ejecutar(() => consentimientoTutor(nombreTutor, parentesco));
          }}
        >
          <p className="font-semibold">Eres menor de edad: tu madre, padre o tutor debe autorizarlo.</p>
          <p className="text-pizarra">Llena esto junto con él o ella.</p>
          <label className="grid gap-1 font-semibold">
            Nombre completo
            <input
              value={nombreTutor}
              onChange={(e) => setNombreTutor(e.target.value)}
              maxLength={200}
              className="min-h-11 rounded-xl border border-[#C7C5DF] bg-white px-3 font-normal"
            />
          </label>
          <label className="grid gap-1 font-semibold">
            Parentesco
            <select
              value={parentesco}
              onChange={(e) => setParentesco(e.target.value as typeof parentesco)}
              className="min-h-11 rounded-xl border border-[#C7C5DF] bg-white px-3 font-normal"
            >
              <option value="madre">Madre</option>
              <option value="padre">Padre</option>
              <option value="tutor_legal">Tutor legal</option>
            </select>
          </label>
          <label className="flex items-start gap-2.5">
            <input
              type="checkbox"
              checked={autorizaTutor}
              onChange={(e) => setAutorizaTutor(e.target.checked)}
              className="mt-0.5 size-4 accent-marca"
            />
            <span>Como madre, padre o tutor, autorizo que conteste el cuestionario.</span>
          </label>
          <button type="submit" disabled={!autorizaTutor || guardando} className={`${primario} w-fit`}>
            Registrar autorización
          </button>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm font-semibold text-[#B42318]">
          {error}
        </p>
      )}
    </section>
  );
}

function CuestionarioBigFive({ onTerminado, onCancelar }: { onTerminado: (e: Evaluacion) => void; onCancelar?: () => void }) {
  const [cuestionario, setCuestionario] = useState<Cuestionario | null>(null);
  const [respuestas, setRespuestas] = useState<Record<number, number>>({});
  const [pagina, setPagina] = useState(0);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    obtenerCuestionario()
      .then(setCuestionario)
      .catch((e: unknown) => setError(mensaje(e, "No se pudo cargar el cuestionario.")));
  }, []);

  if (!cuestionario) {
    return error ? (
      <p role="alert" className={`${tarjeta} text-sm text-[#B42318]`}>
        {error}
      </p>
    ) : (
      <div aria-busy="true" className={tarjeta}>
        <span className="sr-only" role="status">Cargando el cuestionario…</span>
        <div aria-hidden="true">
          <div className="esqueleto h-4 w-40 rounded-full" />
          <div className="esqueleto mt-2 h-2 w-full rounded-full" />
          <div className="esqueleto mt-6 h-5 w-3/4 rounded-full" />
          <div className="mt-4 grid grid-cols-5 gap-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="esqueleto h-12 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const total = cuestionario.reactivos.length;
  const contestadas = Object.keys(respuestas).length;
  const paginas = Math.ceil(total / POR_PAGINA);
  const visibles = cuestionario.reactivos.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);
  const paginaCompleta = visibles.every((r) => respuestas[r.id]);

  async function enviar() {
    if (contestadas < total) {
      setError(`Faltan ${total - contestadas} afirmaciones por contestar.`);
      return;
    }
    setEnviando(true);
    setError("");
    try {
      onTerminado(await enviarRespuestas(respuestas));
    } catch (e) {
      setError(mensaje(e, "No se pudieron calificar tus respuestas."));
      setEnviando(false);
    }
  }

  return (
    <section aria-labelledby="cuestionario" className={tarjeta}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="cuestionario" className="text-lg font-bold text-tinta">
          Cuestionario ({contestadas} de {total})
        </h2>
        {onCancelar && (
          <button type="button" onClick={onCancelar} className="text-sm font-semibold text-marca hover:underline">
            Cancelar
          </button>
        )}
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-linea" aria-hidden="true">
        <div className="h-full rounded-full bg-marca transition-all" style={{ width: `${(contestadas / total) * 100}%` }} />
      </div>
      <p className="mt-3 text-sm text-pizarra">{cuestionario.instrucciones}</p>

      <ol className="mt-4 grid gap-4" start={pagina * POR_PAGINA + 1}>
        {visibles.map((r, i) => (
          <li key={r.id} className="rounded-xl border border-[#ECEBF6] p-3">
            <fieldset>
              <legend className="text-sm font-semibold text-tinta">
                {pagina * POR_PAGINA + i + 1}. {r.texto}
              </legend>
              <div className="mt-2 grid gap-1.5 sm:grid-cols-5">
                {cuestionario.escala.map((op) => (
                  <label
                    key={op.valor}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-linea px-2.5 py-2 text-xs has-[:checked]:border-marca has-[:checked]:bg-tinte has-[:checked]:font-semibold"
                  >
                    <input
                      type="radio"
                      name={`r-${r.id}`}
                      value={op.valor}
                      checked={respuestas[r.id] === op.valor}
                      onChange={() => setRespuestas((prev) => ({ ...prev, [r.id]: op.valor }))}
                      className="accent-marca"
                    />
                    {op.texto}
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>

      {error && (
        <p role="alert" className="mt-3 text-sm font-semibold text-[#B42318]">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <button type="button" disabled={pagina === 0} onClick={() => setPagina((p) => p - 1)} className={secundario}>
          Anterior
        </button>
        <span className="text-xs text-[#6B6A8A]">
          Página {pagina + 1} de {paginas}
        </span>
        {pagina < paginas - 1 ? (
          <button
            type="button"
            disabled={!paginaCompleta}
            title={paginaCompleta ? undefined : "Contesta todas las afirmaciones de esta página"}
            onClick={() => {
              setPagina((p) => p + 1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={primario}
          >
            Siguiente
          </button>
        ) : (
          <button type="button" disabled={enviando || contestadas < total} onClick={enviar} className={primario}>
            {enviando ? "Calculando…" : "Ver mis resultados"}
          </button>
        )}
      </div>
      <p className="mt-4 text-xs text-[#6B6A8A]">
        {cuestionario.nombre}. {cuestionario.traduccion}
      </p>
    </section>
  );
}

function Resultados({
  evaluacion,
  onCambio,
  onBorrada,
}: {
  evaluacion: Evaluacion;
  onCambio: (e: Evaluacion) => void;
  onBorrada: () => void;
}) {
  const [guardando, setGuardando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [error, setError] = useState("");

  async function alternarCompartir() {
    setGuardando(true);
    setError("");
    try {
      onCambio(await compartirEvaluacion(evaluacion.id, evaluacion.privada));
    } catch (e) {
      setError(mensaje(e, "No se pudo cambiar la privacidad."));
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    setGuardando(true);
    try {
      await borrarEvaluacion(evaluacion.id);
      onBorrada();
    } catch (e) {
      setError(mensaje(e, "No se pudo borrar."));
      setGuardando(false);
    }
  }

  return (
    <section aria-labelledby="resultados" className={tarjeta}>
      <h2 id="resultados" className="text-lg font-bold text-tinta">
        Tus resultados · {fecha(evaluacion.creadoEn)}
      </h2>
      <p className="mt-1 text-sm text-pizarra">{evaluacion.aviso}</p>
      {evaluacion.avisosConsistencia.length > 0 && (
        <ul className="mt-3 rounded-xl bg-[#FFF8EB] p-3 text-sm text-[#7A4B00]">
          {evaluacion.avisosConsistencia.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      )}

      <ul className="mt-5 grid gap-5">
        {evaluacion.resultados.map((r) => (
          <li key={r.rasgo}>
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-tinta">{r.nombre}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${NIVEL[r.nivel].clase}`}>
                {NIVEL[r.nivel].texto} · {Math.round(r.puntaje)}
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-linea" role="img" aria-label={`${r.nombre}: ${Math.round(r.puntaje)} de 100`}>
              <div className="h-full rounded-full bg-marca" style={{ width: `${r.puntaje}%` }} />
            </div>
            <p className="mt-1.5 text-sm text-pizarra">{r.interpretacion}</p>
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-xl bg-fondo p-4 text-sm">
        <p className="flex items-center gap-1.5 font-semibold">
          <ShieldCheck size={16} aria-hidden="true" className="text-marca" />
          {evaluacion.privada ? "Privada: solo tú la ves." : "Compartida: las empresas ven solo el nivel (bajo, medio o alto) de cada rasgo."}
        </p>
        <p className="mt-1 text-pizarra">
          Compartirla es opcional y no cambia tu coincidencia con las vacantes. Solo puede haber una evaluación compartida.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={guardando} onClick={alternarCompartir} className={evaluacion.privada ? primario : secundario}>
            {evaluacion.privada ? "Compartir resumen con empresas" : "Dejar de compartir"}
          </button>
          <button
            type="button"
            disabled={guardando}
            onClick={() => setConfirmar(true)}
            className="inline-flex min-h-11 items-center rounded-xl border border-[#B42318] bg-white px-4 text-sm font-semibold text-[#B42318] hover:bg-[#FEF2F2]"
          >
            Borrar esta evaluación
          </button>
        </div>
        {confirmar && (
          <div role="alertdialog" aria-labelledby="borrar-ev" className="mt-3 rounded-xl border border-[#B42318] bg-white p-3">
            <p id="borrar-ev" className="font-semibold text-[#7A271A]">
              ¿Borrar esta evaluación? No se puede deshacer.
            </p>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={borrar} className="rounded-lg bg-[#B42318] px-3 py-1.5 font-semibold text-white">
                Sí, borrar
              </button>
              <button type="button" onClick={() => setConfirmar(false)} className="rounded-lg border border-[#C7C5DF] px-3 py-1.5 font-semibold">
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm font-semibold text-[#B42318]">
          {error}
        </p>
      )}
    </section>
  );
}

export function AutoconocimientoView() {
  const [estado, setEstado] = useState<EstadoAutoconocimiento | null>(null);
  const [evaluaciones, setEvaluaciones] = useState<Evaluacion[]>([]);
  const [seleccionada, setSeleccionada] = useState<string | null>(null);
  const [contestando, setContestando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmarRevocar, setConfirmarRevocar] = useState(false);
  const [aviso, setAviso] = useState("");

  const cargar = useCallback(async () => {
    try {
      const e = await obtenerEstado();
      setEstado(e);
      const lista = e.consentimientoEn ? await listarEvaluaciones() : [];
      setEvaluaciones(lista);
      setSeleccionada((actual) => (actual && lista.some((x) => x.id === actual) ? actual : lista[0]?.id ?? null));
      setError(null);
    } catch (err) {
      setError(mensaje(err, "No se pudo cargar tu autoconocimiento."));
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    (async () => {
      try {
        const e = await obtenerEstado();
        const lista = e.consentimientoEn ? await listarEvaluaciones() : [];
        if (!vigente) return;
        setEstado(e);
        setEvaluaciones(lista);
        setSeleccionada(lista[0]?.id ?? null);
      } catch (err) {
        if (vigente) setError(mensaje(err, "No se pudo cargar tu autoconocimiento."));
      }
    })();
    return () => {
      vigente = false;
    };
  }, []);

  async function revocar() {
    try {
      setEstado(await revocarConsentimiento());
      setEvaluaciones([]);
      setSeleccionada(null);
      setAviso("Retiraste tu consentimiento y borramos todas tus evaluaciones.");
    } catch (e) {
      setError(mensaje(e, "No se pudo retirar el consentimiento."));
    } finally {
      setConfirmarRevocar(false);
    }
  }

  const evaluacion = evaluaciones.find((e) => e.id === seleccionada) ?? null;

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-5 py-2 text-tinta">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Autoconocimiento</h1>
        <p className="mt-1 text-sm text-pizarra">
          Conoce tus rasgos de personalidad con el cuestionario Big Five (50 afirmaciones, unos 10 minutos).
        </p>
      </header>

      <p role="status" className="rounded-xl bg-tinte px-4 py-2 text-sm text-marca empty:hidden">
        {aviso}
      </p>

      {error && (
        <div role="alert" className="rounded-2xl border border-[#B42318] bg-[#FEF3F2] p-4 text-sm text-[#7A271A]">
          <p className="font-semibold">{error}</p>
          <button type="button" onClick={cargar} className="mt-2 font-semibold text-marca underline">
            Reintentar
          </button>
        </div>
      )}

      {!estado && !error && (
        <div aria-busy="true" className="rounded-2xl border border-linea bg-white p-5 sm:p-6">
          <span className="sr-only" role="status">Cargando tu autoconocimiento…</span>
          <div aria-hidden="true">
            <div className="esqueleto h-5 w-48 rounded-full" />
            <div className="esqueleto mt-2.5 h-3.5 w-3/4 rounded-full" />
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="mt-5">
                <div className="flex justify-between">
                  <div className="esqueleto h-3.5 w-28 rounded-full" />
                  <div className="esqueleto h-5 w-16 rounded-full" />
                </div>
                <div className="esqueleto mt-2 h-2 w-full rounded-full" />
                <div className="esqueleto mt-2 h-3 w-4/5 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      )}

      {estado && !estado.puedeEvaluar && <Requisitos estado={estado} onCambio={setEstado} />}

      {estado?.puedeEvaluar && (contestando || evaluaciones.length === 0) && (
        <CuestionarioBigFive
          onCancelar={evaluaciones.length > 0 ? () => setContestando(false) : undefined}
          onTerminado={(nueva) => {
            setEvaluaciones((prev) => [nueva, ...prev]);
            setSeleccionada(nueva.id);
            setContestando(false);
            setAviso("¡Listo! Estos son tus resultados.");
          }}
        />
      )}

      {!contestando && evaluacion && (
        <>
          <Resultados
            evaluacion={evaluacion}
            onCambio={(e) =>
              setEvaluaciones((prev) =>
                prev.map((x) => (x.id === e.id ? e : e.privada ? x : { ...x, privada: true }))
              )
            }
            onBorrada={() => {
              const resto = evaluaciones.filter((x) => x.id !== evaluacion.id);
              setEvaluaciones(resto);
              setSeleccionada(resto[0]?.id ?? null);
              setAviso("Evaluación borrada.");
            }}
          />

          <section aria-labelledby="historial" className={tarjeta}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="historial" className="font-bold">
                Historial
              </h2>
              <button type="button" onClick={() => setContestando(true)} className={secundario}>
                Contestar de nuevo
              </button>
            </div>
            <ul className="mt-3 grid gap-1.5 text-sm">
              {evaluaciones.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    aria-current={e.id === seleccionada ? "true" : undefined}
                    onClick={() => setSeleccionada(e.id)}
                    className="flex w-full justify-between rounded-xl px-3 py-2 text-left hover:bg-fondo aria-[current=true]:bg-tinte aria-[current=true]:font-semibold"
                  >
                    <span>{fecha(e.creadoEn)}</span>
                    <span className="text-xs text-[#6B6A8A]">{e.privada ? "Privada" : "Compartida"}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {estado?.consentimientoEn && (
        <section className="rounded-2xl border border-linea bg-white p-4 text-sm">
          <p className="text-pizarra">
            Diste tu consentimiento el {fecha(estado.consentimientoEn)}
            {estado.tutor?.nombre ? ` y te autorizó ${estado.tutor.nombre}` : ""}.
          </p>
          {!confirmarRevocar ? (
            <button type="button" onClick={() => setConfirmarRevocar(true)} className="mt-2 font-semibold text-[#B42318] hover:underline">
              Retirar mi consentimiento y borrar todo
            </button>
          ) : (
            <div role="alertdialog" aria-labelledby="revocar" className="mt-2 rounded-xl border border-[#B42318] bg-[#FEF2F2] p-3">
              <p id="revocar" className="font-semibold text-[#7A271A]">
                Se borrarán todas tus evaluaciones y no podrás contestar hasta volver a dar tu consentimiento. ¿Continuar?
              </p>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={revocar} className="rounded-lg bg-[#B42318] px-3 py-1.5 font-semibold text-white">
                  Sí, retirar y borrar
                </button>
                <button type="button" onClick={() => setConfirmarRevocar(false)} className="rounded-lg border border-[#C7C5DF] bg-white px-3 py-1.5 font-semibold">
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
