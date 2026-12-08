import type { NextRequest } from "next/server";
import { forwardInsigniasRequest } from "@/components/mis-insignias/proxyHelper";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ codigo: string }> },
) {
  const { codigo } = await context.params;
  return forwardInsigniasRequest(
    request,
    `/insignias/verificar/${encodeURIComponent(codigo)}`,
    "GET",
  );
}
