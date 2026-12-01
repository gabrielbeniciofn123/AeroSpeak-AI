import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getPublicSupabaseConfig, getAppOrigin } from "@/config/environment";
import type { Database } from "@/types/database";

export async function createSupabaseServerClient() {
  const config = getPublicSupabaseConfig();
  if (!config) throw new Error("supabase-not-configured");
  const store = await cookies();
  return createServerClient<Database>(config.url, config.key, {
    cookieOptions: {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: getAppOrigin()?.startsWith("https:") ?? false,
    },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (values) => {
        try {
          values.forEach(({ name, value, options }) =>
            store.set(name, value, { ...options, httpOnly: true, sameSite: "lax" }),
          );
        } catch {
          /* Server Components cannot set cookies; proxy.ts refreshes them. */
        }
      },
    },
  });
}
