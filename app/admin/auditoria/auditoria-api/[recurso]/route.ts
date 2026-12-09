import type { NextRequest } from "next/server";

const sinCache = { "Cache-Control": "private, no-store" };

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ recurso: string }> },
) {
  const { recurso } = await params;
  if (recurso !== "eventos" && recurso !== "acciones") {
    return Response.json({ detail: "Recurso de auditoría no encontrado." }, { status: 404 });
  }

  const base = (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
  if (!base) {
    return Response.json(
      { detail: "No se configuró NEXT_PUBLIC_API_URL." },
      { status: 503, headers: sinCache },
    );
  }

  const headers = new Headers({ Accept: "application/json" });
  const autorizacion = request.headers.get("Authorization");
  if (autorizacion) headers.set("Authorization", autorizacion);

  const ruta = recurso === "acciones" ? "/admin/auditoria/acciones" : "/admin/auditoria";
  try {
    const respuesta = await fetch(`${base}${ruta}${request.nextUrl.search}`, {
      headers,
      cache: "no-store",
      signal: request.signal,
    });
    return new Response(respuesta.body, {
      status: respuesta.status,
      headers: {
        ...sinCache,
        "Content-Type": respuesta.headers.get("Content-Type") ?? "application/json",
      },
    });
  } catch {
    return Response.json(
      { detail: "No se pudo conectar con la API de auditoría." },
      { status: 502, headers: sinCache },
    );
  }
}
