import { NextResponse, type NextRequest } from "next/server";

function getBackendBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
}

type RouteContext = {
  params: Promise<{ path?: string[] }>;
};

async function forwardRequest(req: NextRequest, context: RouteContext) {
  const backendUrl = getBackendBaseUrl();
  if (!backendUrl) {
    console.error("[admin/dashboard] Falta configurar NEXT_PUBLIC_API_URL.");
    return NextResponse.json(
      { detail: "El servicio no está disponible en este momento." },
      { status: 503 },
    );
  }

  const { path = [] } = await context.params;
  const subPath = path.join("/");
  const search = req.nextUrl.search;
  const targetUrl = `${backendUrl}/admin/${subPath}${search}`;

  const headers = new Headers();
  headers.set("Accept", "application/json");

  const auth = req.headers.get("authorization");
  if (auth) headers.set("Authorization", auth);

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      cache: "no-store",
    });
    const bodyText = await upstream.text();

    return new NextResponse(bodyText, {
      status: upstream.status,
      headers: {
        "Content-Type":
          upstream.headers.get("content-type") ?? "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      { detail: "No pudimos conectarnos con el servidor en este momento." },
      { status: 502 },
    );
  }
}

export async function GET(req: NextRequest, context: RouteContext) {
  return forwardRequest(req, context);
}
