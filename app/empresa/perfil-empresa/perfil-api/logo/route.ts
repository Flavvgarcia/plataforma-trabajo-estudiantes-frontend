import { NextResponse, type NextRequest } from "next/server";

function getBackendBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
}

function missingUrlResponse(): NextResponse {
  return NextResponse.json(
    {
      detail:
        "No se configuró NEXT_PUBLIC_API_URL. Agrega la URL del backend en .env.local.",
    },
    { status: 503 },
  );
}

function backendUnavailableResponse(): NextResponse {
  return NextResponse.json(
    {
      detail:
        "No se pudo conectar con el servidor de Talented. Verifica que el backend esté activo.",
    },
    { status: 502 },
  );
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) return missingUrlResponse();

  const empresaId = request.nextUrl.searchParams.get("empresaId")?.trim();
  if (!empresaId) {
    return NextResponse.json(
      { detail: "Falta el identificador de la empresa." },
      { status: 400 },
    );
  }

  const headers = new Headers();
  const authorization = request.headers.get("authorization");
  if (authorization) headers.set("Authorization", authorization);

  try {
    const upstream = await fetch(
      `${baseUrl}/empresas/${encodeURIComponent(empresaId)}/logo`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      },
    );

    if (!upstream.ok) {
      const text = await upstream.text();
      return new NextResponse(text, {
        status: upstream.status,
        headers: {
          "Content-Type":
            upstream.headers.get("content-type") ?? "application/json",
        },
      });
    }

    const bytes = await upstream.arrayBuffer();
    return new NextResponse(bytes, {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "image/webp",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return backendUnavailableResponse();
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) return missingUrlResponse();

  const headers = new Headers({ Accept: "application/json" });
  const authorization = request.headers.get("authorization");
  if (authorization) headers.set("Authorization", authorization);

  try {
    const incomingFormData = await request.formData();
    const archivo = incomingFormData.get("archivo");
    if (!(archivo instanceof File)) {
      return NextResponse.json(
        { detail: "Selecciona una imagen PNG o JPG para subir." },
        { status: 422 },
      );
    }

    const outgoingFormData = new FormData();
    outgoingFormData.append("archivo", archivo, archivo.name);

    const upstream = await fetch(`${baseUrl}/empresa/logo`, {
      method: "PUT",
      headers,
      body: outgoingFormData,
      cache: "no-store",
    });

    if (upstream.status === 204) {
      return new NextResponse(null, { status: 204 });
    }

    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "Content-Type":
          upstream.headers.get("content-type") ?? "application/json",
      },
    });
  } catch {
    return backendUnavailableResponse();
  }
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) return missingUrlResponse();

  const headers = new Headers({ Accept: "application/json" });
  const authorization = request.headers.get("authorization");
  if (authorization) headers.set("Authorization", authorization);

  try {
    const upstream = await fetch(`${baseUrl}/empresa/logo`, {
      method: "DELETE",
      headers,
      cache: "no-store",
    });

    if (upstream.status === 204) {
      return new NextResponse(null, { status: 204 });
    }

    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "Content-Type":
          upstream.headers.get("content-type") ?? "application/json",
      },
    });
  } catch {
    return backendUnavailableResponse();
  }
}