import { NextResponse, type NextRequest } from "next/server";
import { neonAuth } from "@/lib/auth/servidor";

/** Proxy de Neon Auth (correo y contraseña, Google y sesión). */
type Contexto = { params: Promise<{ path: string[] }> };

function sinConfigurar() {
  return NextResponse.json(
    {
      detail:
        "Neon Auth no está configurado: agrega NEON_AUTH_BASE_URL y NEON_AUTH_COOKIE_SECRET (32 caracteres o más) en .env.local.",
    },
    { status: 503 },
  );
}

async function atender(request: NextRequest, contexto: Contexto): Promise<Response> {
  const auth = neonAuth();
  if (!auth) return sinConfigurar();
  const manejadores = auth.handler() as Record<string, (r: NextRequest, c: Contexto) => Promise<Response>>;
  const manejador = manejadores[request.method];
  if (!manejador) return NextResponse.json({ detail: "Método no permitido" }, { status: 405 });
  return manejador(request, contexto);
}

export const GET = atender;
export const POST = atender;
export const PUT = atender;
export const PATCH = atender;
export const DELETE = atender;
