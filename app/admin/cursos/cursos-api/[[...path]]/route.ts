import type { NextRequest } from "next/server";

const headersNoCache = { "Cache-Control": "private, no-store" };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Context = { params: Promise<{ path?: string[] }> };

function error(detail: string, status: number) {
  return Response.json({ detail }, { status, headers: headersNoCache });
}

async function forward(request: NextRequest, path: string) {
  const base = (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
  if (!base) return error("No se configuró NEXT_PUBLIC_API_URL.", 503);

  const authorization = request.headers.get("Authorization");
  if (!authorization || !/^Bearer \S+$/i.test(authorization)) {
    return error("Inicia sesión para administrar cursos.", 401);
  }

  const headers = new Headers({ Accept: "application/json", Authorization: authorization });
  const method = request.method;

  try {
    const init: RequestInit = {
      method,
      headers,
      cache: "no-store",
      redirect: "error",
      signal: request.signal,
    };
    if (method === "PATCH") {
      headers.set("Content-Type", "application/json");
      init.body = await request.text();
    }

    const upstream = await fetch(base + path, init);
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        ...headersNoCache,
        "Content-Type": upstream.headers.get("Content-Type") ?? "application/json",
      },
    });
  } catch {
    return error("No se pudo conectar con la API de cursos.", 502);
  }
}

export async function GET(request: NextRequest, { params }: Context) {
  const { path = [] } = await params;
  if (path.length === 0) return forward(request, "/admin/cursos");
  if (path.length !== 1 || path[0] !== "detalle") return error("Ruta de cursos no encontrada.", 404);

  const id = request.nextUrl.searchParams.get("id");
  if (!id || id.length > 200 || id === "." || id === ".." || /[/\\\u0000-\u001f\u007f]/.test(id)) {
    return error("El identificador externo del curso no es válido.", 400);
  }
  return forward(request, "/cursos/" + encodeURIComponent(id));
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const { path = [] } = await params;
  if (path.length !== 2 || path[1] !== "estado" || !uuid.test(path[0])) {
    return error("Ruta de cursos no encontrada.", 404);
  }
  return forward(request, "/admin/cursos/" + path[0] + "/estado");
}
