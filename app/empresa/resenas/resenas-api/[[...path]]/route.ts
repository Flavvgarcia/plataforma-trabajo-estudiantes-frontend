import { NextResponse, type NextRequest } from "next/server";

/**
 * Ruta puente para Empresa › Reseñas: el navegador llama a /empresa/resenas/resenas-api/... y este
 * handler reenvía la petición al backend desde el servidor (evita errores de CORS).
 * Solo se permiten las rutas que usa la vista: /empresa/..., /empresas/... y /resenas/...
 */

const PREFIJOS_PERMITIDOS = new Set(["empresa", "empresas", "resenas"]);

function getBackendBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
}

type RouteContext = {
  params: Promise<{ path?: string[] }>;
};

async function forwardRequest(req: NextRequest, context: RouteContext) {
  const backendUrl = getBackendBaseUrl();
  if (!backendUrl) {
    return NextResponse.json(
      { detail: "No se configuró NEXT_PUBLIC_API_URL en .env.local." },
      { status: 503 },
    );
  }

  const { path = [] } = await context.params;
  if (!PREFIJOS_PERMITIDOS.has(path[0] ?? "")) {
    return NextResponse.json({ detail: "Ruta no disponible." }, { status: 404 });
  }
  const subPath = path.map(encodeURIComponent).join("/");
  const targetUrl = `${backendUrl}/${subPath}${req.nextUrl.search}`;

  const headers = new Headers();
  headers.set("Accept", "application/json");

  const auth = req.headers.get("authorization");
  if (auth) headers.set("Authorization", auth);

  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);

  const init: RequestInit = {
    method: req.method,
    headers,
    cache: "no-store",
  };

  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = await req.text();
  }

  try {
    const upstream = await fetch(targetUrl, init);
    const bodyText = await upstream.text();

    return new NextResponse(bodyText, {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      { detail: "No se pudo conectar con el servidor backend." },
      { status: 502 },
    );
  }
}

export async function GET(req: NextRequest, context: RouteContext) {
  return forwardRequest(req, context);
}

export async function POST(req: NextRequest, context: RouteContext) {
  return forwardRequest(req, context);
}
