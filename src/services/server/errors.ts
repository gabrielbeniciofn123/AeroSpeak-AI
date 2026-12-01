import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { getAppOrigin } from "@/config/environment";
import { hasSameOrigin } from "@/lib/security";

export class ServiceError extends Error {
  constructor(
    public code: string,
    public status = 500,
  ) {
    super(code);
  }
}
export function assertMutationOrigin(request: NextRequest) {
  const origin = getAppOrigin();
  if (!origin) throw new ServiceError("backend_not_configured", 503);
  if (!hasSameOrigin(request.headers.get("origin"), origin))
    throw new ServiceError("invalid_origin", 403);
}
export function errorResponse(error: unknown) {
  const known = error instanceof ServiceError;
  return NextResponse.json(
    { error: known ? error.code : "service_unavailable" },
    { status: known ? error.status : 503, headers: { "Cache-Control": "private, no-store" } },
  );
}
