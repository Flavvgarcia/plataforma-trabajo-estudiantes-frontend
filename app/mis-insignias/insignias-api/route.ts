import type { NextRequest } from "next/server";
import { forwardInsigniasRequest } from "@/components/mis-insignias/proxyHelper";

export async function GET(request: NextRequest) {
  return forwardInsigniasRequest(request, "/insignias", "GET");
}
