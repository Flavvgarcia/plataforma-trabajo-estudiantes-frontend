import { NextResponse, type NextRequest } from "next/server";

function getBackendBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
}

export async function forwardInsigniasRequest(
  request: NextRequest,
  backendPath: string,
  method: "GET" | "PATCH",
): Promise<NextResponse> {
  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) {
    console.error("[mis-insignias] Falta configurar NEXT_PUBLIC_API_URL en .env.local");
    return NextResponse.json(
      { detail: "El servicio de insignias no está disponible en este momento." },
      { status: 503 },
    );
  }

  const headers = new Headers({ Accept: "application/json" });
  const authorization = request.headers.get("authorization");
  if (authorization) {
    headers.set("Authorization", authorization);
  }

  let body: string | undefined;
  if (method === "PATCH") {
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
      { detail: "No pudimos conectarnos con el servicio. Intenta más tarde." },
      { status: 502 },
    );
  }
}
