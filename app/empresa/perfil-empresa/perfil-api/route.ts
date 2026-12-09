import { NextResponse, type NextRequest } from "next/server";

function getBackendBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
}

async function forwardProfileRequest(
  request: NextRequest,
  method: "GET" | "PATCH",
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

  const upstreamMethod = method === "PATCH" ? "PUT" : "GET";
  let body: string | undefined;

  if (method === "PATCH") {
    headers.set("Content-Type", "application/json");
    const raw = (await request.json()) as Record<string, unknown>;
    body = JSON.stringify({
      nombre: raw.nombre ?? "",
      sector: raw.sector || null,
      tamano: raw.tamano || null,
      ubicacion: raw.ubicacion || null,
      sitio_web: raw.sitio_web || null,
      descripcion: raw.descripcion || null,
    });
  }

  try {
    const upstream = await fetch(`${baseUrl}/empresa/perfil`, {
      method: upstreamMethod,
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

export async function GET(request: NextRequest): Promise<NextResponse> {
  return forwardProfileRequest(request, "GET");
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  return forwardProfileRequest(request, "PATCH");
}