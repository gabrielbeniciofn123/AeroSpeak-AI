import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAppOrigin, isBackendConfigured } from "@/config/environment";
import { safeNextPath } from "@/lib/security";

export async function GET(request: NextRequest) {
  const origin = getAppOrigin() ?? request.nextUrl.origin;
  if (!isBackendConfigured())
    return NextResponse.redirect(new URL("/login?reason=configuration", origin));
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  if (tokenHash && (type === "email" || type === "signup" || type === "recovery")) {
    try {
      const client = await createSupabaseServerClient();
      const { data, error } = await client.auth.verifyOtp({ token_hash: tokenHash, type });
      if (!error && data.user) {
        const response = NextResponse.redirect(
          new URL(
            type === "recovery"
              ? "/reset-password"
              : safeNextPath(request.nextUrl.searchParams.get("next"), "/onboarding"),
            origin,
          ),
        );
        response.headers.set("Cache-Control", "private, no-store");
        if (type === "recovery")
          response.cookies.set("aerospeak-recovery", data.user.id, {
            httpOnly: true,
            secure: new URL(origin).protocol === "https:",
            sameSite: "lax",
            path: "/",
            maxAge: 600,
          });
        return response;
      }
    } catch {}
  }
  return NextResponse.redirect(new URL("/login?error=confirmation_failed", origin));
}
