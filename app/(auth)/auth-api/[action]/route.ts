import { NextResponse, type NextRequest } from "next/server";

const ALLOWED_GET_ACTIONS: Record<string, string> = {
  yo: "/yo",
  cuenta: "/cuenta",
};

const ALLOWED_POST_ACTIONS: Record<string, string> = {
  "dev-token": "/auth/dev/token",
  registro: "/registro",
};

function getBackendBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
}

async function forwardToBackend(
  request: NextRequest,
  method: "GET" | "POST",
  backendPath: string,
): Promise<NextResponse> {
  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) {
    return NextResponse.json(
      {
        detail:
          "No se configuró NEXT_PUBLIC_API_URL. Agrega la URL del backend en .env.local.",
      },
      { status: 503 },
    );
  }

  const headers = new Headers({ Accept: "application/json" });
  const authorization = request.headers.get("authorization");
  if (authorization) {
    headers.set("Authorization", authorization);
  }

  let body: string | undefined;
  if (method === "POST") {
    headers.set("Content-Type", "application/json");
    body = await request.text();
  }

  try {
    const upstream = await fetch(`${baseUrl}${backendPath}`, {
      method,
      headers,
      body,
      cache: "no-store",
    });

    const contentType =
      upstream.headers.get("content-type") ?? "application/json";
    const text = await upstream.text();

    return new NextResponse(text, {
      status: upstream.status,
      headers: { "Content-Type": contentType },
    });
  } catch {
    return NextResponse.json(
      {
        detail:
          "No se pudo conectar con el servidor de Talented. Verifica que el backend esté activo.",
      },
      { status: 502 },
    );
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ action: string }> },
): Promise<NextResponse> {
  const { action } = await context.params;
  const backendPath = ALLOWED_GET_ACTIONS[action];
  if (!backendPath) {
    return NextResponse.json({ detail: "Ruta no encontrada" }, { status: 404 });
  }
  return forwardToBackend(request, "GET", backendPath);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ action: string }> },
): Promise<NextResponse> {
  const { action } = await context.params;
  const backendPath = ALLOWED_POST_ACTIONS[action];
  if (!backendPath) {
    return NextResponse.json({ detail: "Ruta no encontrada" }, { status: 404 });
  }
  return forwardToBackend(request, "POST", backendPath);
}
