import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAppOrigin, isBackendConfigured } from "@/config/environment";
import { safeNextPath } from "@/lib/security";

export async function GET(request: NextRequest) {
  const origin = getAppOrigin() ?? request.nextUrl.origin;
  const failure = () => NextResponse.redirect(new URL("/login?error=confirmation_failed", origin));
  if (!isBackendConfigured())
    return NextResponse.redirect(new URL("/login?reason=configuration", origin));
  const code = request.nextUrl.searchParams.get("code");
  if (!code) return failure();
  try {
    const client = await createSupabaseServerClient();
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (error || !data.user) return failure();
    const recovery = request.nextUrl.searchParams.get("intent") === "recovery";
    const response = NextResponse.redirect(
      new URL(
        recovery
          ? "/reset-password"
          : safeNextPath(request.nextUrl.searchParams.get("next"), "/onboarding"),
        origin,
      ),
    );
    response.headers.set("Cache-Control", "private, no-store");
    if (recovery)
      response.cookies.set("aerospeak-recovery", data.user.id, {
        httpOnly: true,
        secure: new URL(origin).protocol === "https:",
        sameSite: "lax",
        path: "/",
        maxAge: 600,
      });
    return response;
  } catch {
    return failure();
  }
}
