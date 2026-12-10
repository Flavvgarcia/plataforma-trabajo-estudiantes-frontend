import { NextResponse, type NextRequest } from "next/server";
import { isUuid, type Resume } from "@/components/mis-cvs/resume";
import { resumeDocx } from "@/components/mis-cvs/word";

/**
 * Descarga en Word de un CV adaptado. El backend solo genera PDF, así que aquí se pide el
 * contenido del CV (`GET /cv-adaptados/{id}`) y se arma el .docx en el servidor de Next.js.
 */
type Contexto = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, contexto: Contexto): Promise<Response> {
  const { id } = await contexto.params;
  if (!isUuid(id)) return NextResponse.json({ detail: "CV no encontrado" }, { status: 404 });
  const base = (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
  if (!base) return NextResponse.json({ detail: "Falta API_URL en .env.local." }, { status: 503 });
  const authorization = request.headers.get("authorization");
  if (!authorization) return NextResponse.json({ detail: "Inicia sesión para descargar tu CV." }, { status: 401 });

  let respuesta: Response;
  try {
    respuesta = await fetch(`${base}/cv-adaptados/${id}`, {
      headers: { Authorization: authorization, Accept: "application/json" },
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ detail: "No se pudo conectar con el servidor de Talented." }, { status: 502 });
  }
  if (!respuesta.ok) {
    return new Response(respuesta.body, {
      status: respuesta.status,
      headers: { "Content-Type": respuesta.headers.get("content-type") ?? "application/json" },
    });
  }
  const cv = (await respuesta.json()) as Resume;
  return new Response(new Uint8Array(resumeDocx(cv)), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="CV-v${cv.version}.docx"`,
      "Cache-Control": "private, no-store",
    },
  });
}
