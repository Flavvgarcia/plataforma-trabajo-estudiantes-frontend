import { apiJson, cuerpoJson } from "@/lib/api";

export interface EstadoAutoconocimiento {
  puedeEvaluar: boolean;
  faltaFechaNacimiento: boolean;
  faltaConsentimiento: boolean;
  faltaTutor: boolean;
  esMenor: boolean;
  consentimientoEn: string | null;
  tutor: { nombre: string | null; otorgadoEn: string } | null;
  evaluaciones: number;
}

export interface Cuestionario {
  nombre: string;
  fuente: string;
  traduccion: string;
  instrucciones: string;
  escala: Array<{ valor: number; texto: string }>;
  reactivos: Array<{ id: number; texto: string }>;
}

export type Nivel = "bajo" | "medio" | "alto";

export interface Rasgo {
  rasgo: string;
  nombre: string;
  puntaje: number;
  nivel: Nivel;
  interpretacion: string;
}

export interface Evaluacion {
  id: string;
  privada: boolean;
  creadoEn: string;
  resultados: Rasgo[];
  aviso: string;
  avisosConsistencia: string[];
}

interface ConsentimientoApi {
  nombre_tutor: string | null;
  otorgado_en: string;
}

interface EstadoApi {
  puede_evaluar: boolean;
  pendiente: string[];
  es_menor: boolean;
  consentimiento_datos_sensibles: ConsentimientoApi | null;
  consentimiento_tutor: ConsentimientoApi | null;
  evaluaciones: number;
}

interface EvaluacionApi {
  id: string;
  privada: boolean;
  creado_en: string;
  resultados: Rasgo[];
  aviso: string;
  consistencia?: { confiable: boolean; avisos: string[] };
}

function mapearEstado(e: EstadoApi): EstadoAutoconocimiento {
  // El backend explica lo pendiente con texto técnico; aquí se deduce de los datos.
  const faltaFecha = e.pendiente.some((p) => p.toLowerCase().includes("nacimiento"));
  return {
    puedeEvaluar: e.puede_evaluar,
    faltaFechaNacimiento: faltaFecha,
    faltaConsentimiento: !e.consentimiento_datos_sensibles,
    faltaTutor: e.es_menor && !e.consentimiento_tutor,
    esMenor: e.es_menor,
    consentimientoEn: e.consentimiento_datos_sensibles?.otorgado_en ?? null,
    tutor: e.consentimiento_tutor
      ? { nombre: e.consentimiento_tutor.nombre_tutor, otorgadoEn: e.consentimiento_tutor.otorgado_en }
      : null,
    evaluaciones: e.evaluaciones,
  };
}

function mapearEvaluacion(e: EvaluacionApi): Evaluacion {
  return {
    id: e.id,
    privada: e.privada,
    creadoEn: e.creado_en,
    resultados: e.resultados,
    aviso: e.aviso,
    avisosConsistencia: e.consistencia?.avisos ?? [],
  };
}

const R = "/autoconocimiento";

export async function obtenerEstado(): Promise<EstadoAutoconocimiento> {
  return mapearEstado(await apiJson<EstadoApi>(`${R}/estado`, {}, "No se pudo consultar tu estado."));
}

export async function darConsentimiento(): Promise<EstadoAutoconocimiento> {
  return mapearEstado(await apiJson<EstadoApi>(`${R}/consentimiento`, cuerpoJson({ acepto: true })));
}

export async function consentimientoTutor(
  nombreTutor: string,
  parentesco: "madre" | "padre" | "tutor_legal"
): Promise<EstadoAutoconocimiento> {
  return mapearEstado(
    await apiJson<EstadoApi>(
      `${R}/consentimiento-tutor`,
      cuerpoJson({ nombre_tutor: nombreTutor.trim(), parentesco, acepto: true })
    )
  );
}

/** Retira el consentimiento y borra todas las evaluaciones. */
export async function revocarConsentimiento(): Promise<EstadoAutoconocimiento> {
  return mapearEstado(await apiJson<EstadoApi>(`${R}/consentimiento/revocar`, { method: "POST" }));
}

export async function obtenerCuestionario(): Promise<Cuestionario> {
  return apiJson<Cuestionario>(`${R}/cuestionario`, {}, "No se pudo cargar el cuestionario.");
}

export async function enviarRespuestas(respuestas: Record<number, number>): Promise<Evaluacion> {
  return mapearEvaluacion(
    await apiJson<EvaluacionApi>(`${R}/evaluaciones`, cuerpoJson({ respuestas }), "No se pudieron calificar tus respuestas.")
  );
}

export async function listarEvaluaciones(): Promise<Evaluacion[]> {
  return (await apiJson<EvaluacionApi[]>(`${R}/evaluaciones`)).map(mapearEvaluacion);
}

export async function verEvaluacion(id: string): Promise<Evaluacion> {
  return mapearEvaluacion(await apiJson<EvaluacionApi>(`${R}/evaluaciones/${id}`));
}

export async function borrarEvaluacion(id: string): Promise<void> {
  await apiJson(`${R}/evaluaciones/${id}`, { method: "DELETE" }, "No se pudo borrar la evaluación.");
}

export async function compartirEvaluacion(id: string, compartir: boolean): Promise<Evaluacion> {
  return mapearEvaluacion(await apiJson<EvaluacionApi>(`${R}/evaluaciones/${id}/compartir`, cuerpoJson({ compartir }, "PATCH")));
}
