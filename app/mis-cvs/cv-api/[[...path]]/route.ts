import { isUuid, type Resume } from "@/components/mis-cvs/resume";
import { resumeDocx } from "@/components/mis-cvs/word";

type Context = RouteContext<"/mis-cvs/cv-api/[[...path]]">;

function backendPath(method: string, path: string[]) {
  if (!path.length) return "/cv-adaptados";
  const [id, action] = path;
  if (method === "GET" && id === "vacantes" && path.length === 2 && isUuid(action)) {
    return `/vacantes/${action}`;
  }
  if (!isUuid(id)) return null;
  const detail = `/cv-adaptados/${id}`;
  if (method === "GET") {
    if (path.length === 1 || (path.length === 2 && action === "docx")) return detail;
    if (path.length === 2 && action === "pdf") return `${detail}/pdf`;
  }
  return method === "POST" && path.length === 2 && action === "aprobar" ? `${detail}/aprobar` : null;
}

async function forward(request: Request, context: Context) {
  const { path = [] } = await context.params;
  const remotePath = backendPath(request.method, path);
  if (!remotePath) return Response.json({ detail: "Ruta de CV desconocida." }, { status: 404 });

  const base = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!base) return Response.json({ detail: "Falta configurar NEXT_PUBLIC_API_URL." }, { status: 503 });
  const authorization = request.headers.get("Authorization");
  if (!authorization) return Response.json({ detail: "Inicia sesión para acceder a tus CV." }, { status: 401 });

  const word = path[1] === "docx";
  const url = base + remotePath;
  const headers = new Headers({ Authorization: authorization });
  let body: string | undefined;
  if (request.method === "POST" && !path.length) {
    headers.set("Content-Type", "application/json");
    body = await request.text();
  }
  try {
    const upstream = await fetch(url, { method: request.method, headers, body, cache: "no-store", redirect: "error" });
    const responseHeaders = new Headers({ "Cache-Control": "private, no-store" });
    if (word && upstream.ok) {
      const cv: Resume = await upstream.json();
      responseHeaders.set("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      responseHeaders.set("Content-Disposition", `attachment; filename="CV-v${cv.version}.docx"`);
      return new Response(new Uint8Array(resumeDocx(cv)), { headers: responseHeaders });
    }
    for (const key of ["Content-Type", "Content-Disposition"]) {
      const value = upstream.headers.get(key);
      if (value) responseHeaders.set(key, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return Response.json({ detail: "No se pudo obtener el CV del servidor. Vuelve a intentarlo." }, { status: 502 });
  }
}

export const GET = forward;
export const POST = forward;
