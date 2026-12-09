import { NextResponse, type NextRequest } from "next/server";

const UUID_PATTERN = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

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

function resolveBackendPath(
  method: string,
  segments: string[],
  search: string,
): string | null {
  const [p0, p1, p2, p3] = segments;

  if (method === "GET") {
    if (segments.length === 1 && p0 === "perfil") return "/perfil";
    if (segments.length === 2 && p0 === "perfil" && p1 === "cv") {
      return "/perfil/cv";
    }
    if (
      segments.length === 4 &&
      p0 === "perfil" &&
      p1 === "cv" &&
      UUID_PATTERN.test(p2 ?? "") &&
      p3 === "archivo"
    ) {
      return `/perfil/cv/${p2}/archivo`;
    }
    if (segments.length === 1 && p0 === "habilidades") {
      return `/habilidades${search}`;
    }
    return null;
  }

  if (method === "PATCH") {
    if (segments.length === 1 && p0 === "perfil") return "/perfil";
    return null;
  }

  if (method === "PUT") {
    if (segments.length === 2 && p0 === "perfil" && p1 === "visibilidad") {
      return "/perfil/visibilidad";
    }
    if (
      segments.length === 3 &&
      p0 === "perfil" &&
      (p1 === "estudios" || p1 === "experiencias" || p1 === "habilidades") &&
      UUID_PATTERN.test(p2 ?? "")
    ) {
      return `/perfil/${p1}/${p2}`;
    }
    return null;
  }

  if (method === "POST") {
    if (segments.length === 2 && p0 === "perfil") {
      if (p1 === "estudios" || p1 === "experiencias" || p1 === "cv") {
        return `/perfil/${p1}`;
      }
    }
    if (
      segments.length === 3 &&
      p0 === "perfil" &&
      p1 === "cv" &&
      p2 === "procesar"
    ) {
      return "/perfil/cv/procesar";
    }
    return null;
  }

  if (method === "DELETE") {
    if (
      segments.length === 3 &&
      p0 === "perfil" &&
      (p1 === "estudios" ||
        p1 === "experiencias" ||
        p1 === "habilidades" ||
        p1 === "cv") &&
      UUID_PATTERN.test(p2 ?? "")
    ) {
      return `/perfil/${p1}/${p2}`;
    }
    return null;
  }

  return null;
}

async function handleRequest(
  request: NextRequest,
  context: { params: Promise<{ path?: string[] }> },
): Promise<NextResponse> {
  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) return missingUrlResponse();

  const { path = [] } = await context.params;
  const method = request.method.toUpperCase();
  const backendPath = resolveBackendPath(
    method,
    path,
    request.nextUrl.search,
  );

  if (!backendPath) {
    return NextResponse.json(
      { detail: "Ruta no encontrada" },
      { status: 404 },
    );
  }

  const headers = new Headers();
  const authorization = request.headers.get("authorization");
  if (authorization) {
    headers.set("Authorization", authorization);
  }

  const isFileDownload =
    method === "GET" &&
    path.length === 4 &&
    path[0] === "perfil" &&
    path[1] === "cv" &&
    path[3] === "archivo";

  const isCvUpload =
    method === "POST" &&
    path.length === 2 &&
    path[0] === "perfil" &&
    path[1] === "cv";

  let body: BodyInit | undefined;

  if (isCvUpload) {
    headers.set("Accept", "application/json");
    try {
      const incomingFormData = await request.formData();
      const archivo = incomingFormData.get("archivo");
      if (!(archivo instanceof File)) {
        return NextResponse.json(
          { detail: "Selecciona un archivo PDF para subir." },
          { status: 422 },
        );
      }
      const outgoingFormData = new FormData();
      outgoingFormData.append("archivo", archivo, archivo.name);
      body = outgoingFormData;
    } catch {
      return NextResponse.json(
        { detail: "No se pudo leer el archivo enviado." },
        { status: 400 },
      );
    }
  } else {
    headers.set("Accept", isFileDownload ? "application/pdf, application/json" : "application/json");
    if (method === "POST" || method === "PUT" || method === "PATCH") {
      const rawText = await request.text();
      if (rawText) {
        headers.set("Content-Type", "application/json");
        body = rawText;
      }
    }
  }

  try {
    const upstream = await fetch(`${baseUrl}${backendPath}`, {
      method,
      headers,
      body,
      cache: "no-store",
    });

    if (upstream.status === 204) {
      return new NextResponse(null, { status: 204 });
    }

    if (isFileDownload && upstream.ok) {
      const bytes = await upstream.arrayBuffer();
      const responseHeaders = new Headers({
        "Content-Type":
          upstream.headers.get("content-type") ?? "application/pdf",
        "Cache-Control": "no-store",
      });
      const disposition = upstream.headers.get("content-disposition");
      responseHeaders.set(
        "Content-Disposition",
        disposition ?? 'attachment; filename="cv.pdf"',
      );
      return new NextResponse(bytes, {
        status: upstream.status,
        headers: responseHeaders,
      });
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

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path?: string[] }> },
): Promise<NextResponse> {
  return handleRequest(request, context);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ path?: string[] }> },
): Promise<NextResponse> {
  return handleRequest(request, context);
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ path?: string[] }> },
): Promise<NextResponse> {
  return handleRequest(request, context);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ path?: string[] }> },
): Promise<NextResponse> {
  return handleRequest(request, context);
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ path?: string[] }> },
): Promise<NextResponse> {
  return handleRequest(request, context);
}
