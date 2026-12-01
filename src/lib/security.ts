/** Restrict post-auth redirects to application-owned destinations. */
export function safeNextPath(value: unknown, fallback = "/dashboard"): string {
  if (typeof value !== "string" || value.length > 1000) return fallback;
  let decoded = value;
  try {
    for (let i = 0; i < 3; i++) decoded = decodeURIComponent(decoded);
  } catch {
    return fallback;
  }
  if (!decoded.startsWith("/") || decoded.startsWith("//") || /[\\\r\n\x00-\x1f]/.test(decoded))
    return fallback;
  const url = new URL(decoded, "https://aerospeak.invalid");
  if (
    url.origin !== "https://aerospeak.invalid" ||
    !(
      url.pathname === "/dashboard" ||
      url.pathname.startsWith("/dashboard/") ||
      url.pathname === "/onboarding" ||
      url.pathname === "/reset-password"
    )
  )
    return fallback;
  return url.pathname + url.search;
}
export function hasSameOrigin(origin: string | null, trustedOrigin: string) {
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(trustedOrigin).origin;
  } catch {
    return false;
  }
}
export function isPrivilegedKey(value: string) {
  if (value.startsWith("sb_secret_")) return true;
  try {
    return (
      JSON.parse(atob(value.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).role ===
      "service_role"
    );
  } catch {
    return false;
  }
}
