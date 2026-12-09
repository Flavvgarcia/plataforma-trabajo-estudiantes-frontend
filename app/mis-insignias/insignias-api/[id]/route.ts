import type { NextRequest } from "next/server";
import { forwardInsigniasRequest } from "@/components/mis-insignias/proxyHelper";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return forwardInsigniasRequest(
    request,
    `/insignias/${encodeURIComponent(id)}`,
    "PATCH",
  );
}
