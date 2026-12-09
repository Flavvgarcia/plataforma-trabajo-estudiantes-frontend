import type { NextRequest } from "next/server";

type Context = RouteContext<"/admin/moderacion/moderacion-api/[...path]">;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function destination(method: string, path: string[]) {
  const [resource, id, operation] = path;
  if (method === "GET" && path.length === 1) {
    if (resource === "reportes") return "/admin/moderacion/reportes";
    if (resource === "vacantes" || resource === "auditoria") return `/admin/${resource}`;
  }
  if (path.length !== 3 || !uuid.test(id)) return null;
  if (method === "POST" && resource === "reportes" && operation === "decision") {
    return `/admin/moderacion/reportes/${id}/decision`;
  }
  if (method === "PATCH" && resource === "vacantes" && operation === "estado") {
    return `/admin/vacantes/${id}/estado`;
  }
  return null;
}

async function forward(request: NextRequest, context: Context) {
  const { path } = await context.params;
  const route = destination(request.method, path);
  if (!route) return Response.json({ detail: "Ruta de moderación desconocida." }, { status: 404 });
  const token = request.headers.get("authorization");
  if (!token) return Response.json({ detail: "Inicia sesión para abrir Moderación." }, { status: 401 });
  const base = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!base) return Response.json({ detail: "Falta configurar NEXT_PUBLIC_API_URL." }, { status: 503 });

  const query = new URLSearchParams(request.nextUrl.searchParams);
  if (route === "/admin/vacantes") query.set("estado", "vencida");
  const headers = new Headers({ Authorization: token, Accept: "application/json" });
  let body: string | undefined;
  if (request.method !== "GET") {
    headers.set("Content-Type", "application/json");
    body = await request.text();
  }
  try {
    if (request.method === "PATCH") {
      let update;
      try { update = JSON.parse(body || "{}"); } catch { update = null; }
      if (update?.estado !== "vigente" && update?.estado !== "retirada") {
        return Response.json({ detail: "Estado de vacante inválido." }, { status: 422 });
      }
      const current = await fetch(`${base}/admin/vacantes/${path[1]}`, { headers, cache: "no-store", redirect: "error" });
      if (!current.ok) return Response.json(await current.json(), { status: current.status });
      if ((await current.json()).estado !== "vencida") {
        return Response.json({ detail: "Esta vacante ya cambió de estado. La bandeja se ha actualizado." }, { status: 409 });
      }
    }
    const upstream = await fetch(`${base}${route}?${query}`, {
      method: request.method, headers, body, cache: "no-store", redirect: "error",
    });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { "Content-Type": upstream.headers.get("content-type") ?? "application/json", "Cache-Control": "private, no-store" },
    });
  } catch {
    return Response.json({ detail: "No se pudo conectar con el servidor de Talented." }, { status: 502 });
  }
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
