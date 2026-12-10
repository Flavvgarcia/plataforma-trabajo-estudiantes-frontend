import { NextResponse, type NextRequest } from "next/server";

/**
 * Proxy único hacia el backend de Talented.
 * `/api/<ruta del backend>` se reenvía tal cual, con el token del usuario.
 * Solo se permiten los módulos públicos del backend; las integraciones entre
 * servicios (`/integraciones`) y la documentación quedan fuera.
 */
const PREFIJOS_PERMITIDOS = new Set([
  "yo",
  "cuenta",
  "registro",
  "dev-token",
  "perfil",
  "habilidades",
  "vacantes",
  "coincidencias",
  "cursos",
  "cv-adaptados",
  "insignias",
  "empresa",
  "empresas",
  "resenas",
  "autoconocimiento",
  "admin",
  "salud",
]);

const ENCABEZADOS_DE_IDA = ["authorization", "content-type", "accept"];
const ENCABEZADOS_DE_VUELTA = ["content-type", "content-disposition", "cache-control"];

type Contexto = { params: Promise<{ ruta: string[] }> };

function urlBackend(): string {
  return (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
}

function rutaValida(ruta: string[]): boolean {
  if (!ruta.length || !PREFIJOS_PERMITIDOS.has(ruta[0])) return false;
  if (ruta.some((s) => s === "" || s === "." || s === "..")) return false;
  return ruta[0] !== "dev-token" || ruta.length === 1;
}

async function reenviar(request: NextRequest, contexto: Contexto): Promise<Response> {
  const { ruta } = await contexto.params;
  if (!rutaValida(ruta)) {
    return NextResponse.json({ detail: "Ruta no encontrada" }, { status: 404 });
  }

  const base = urlBackend();
  if (!base) {
    return NextResponse.json(
      { detail: "Falta API_URL en .env.local con la URL del backend." },
      { status: 503 },
    );
  }

  const headers = new Headers();
  for (const nombre of ENCABEZADOS_DE_IDA) {
    const valor = request.headers.get(nombre);
    if (valor) headers.set(nombre, valor);
  }

  const conCuerpo = request.method !== "GET" && request.method !== "HEAD";
  const cuerpo = conCuerpo ? await request.arrayBuffer() : undefined;
  // `/api/auth/*` es de Neon Auth; el token de desarrollo del backend se pide en `/api/dev-token`
  // (el backend lo apaga en producción con AUTH_MODO_DEV=false).
  const rutaBackend = ruta[0] === "dev-token" ? ["auth", "dev", "token"] : ruta;
  const destino = `${base}/${rutaBackend.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;

  let respuesta: Response;
  try {
    respuesta = await fetch(destino, {
      method: request.method,
      headers,
      body: cuerpo && cuerpo.byteLength > 0 ? cuerpo : undefined,
      cache: "no-store",
      redirect: "manual",
    });
  } catch {
    return NextResponse.json(
      { detail: "No se pudo conectar con el servidor de Talented. Verifica que el backend esté activo." },
      { status: 502 },
    );
  }

  const salida = new Headers();
  for (const nombre of ENCABEZADOS_DE_VUELTA) {
    const valor = respuesta.headers.get(nombre);
    if (valor) salida.set(nombre, valor);
  }
  const sinCuerpo = respuesta.status === 204 || respuesta.status === 304;
  return new Response(sinCuerpo ? null : respuesta.body, { status: respuesta.status, headers: salida });
}

export const GET = reenviar;
export const POST = reenviar;
export const PUT = reenviar;
export const PATCH = reenviar;
export const DELETE = reenviar;
