import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isBackendConfigured } from "@/config/environment";
import { ServiceError } from "./errors";

export const getVerifiedUser = cache(async () => {
  if (!isBackendConfigured()) return null;
  const client = await createSupabaseServerClient();
  const { data, error } = await client.auth.getUser();
  return error || !data.user?.email_confirmed_at ? null : data.user;
});
export async function requireAccount() {
  if (!isBackendConfigured()) throw new ServiceError("backend_not_configured", 503);
  const user = await getVerifiedUser();
  if (!user) throw new ServiceError("authentication_required", 401);
  return { user, client: await createSupabaseServerClient() };
}
export async function requirePageAccount() {
  if (!isBackendConfigured()) redirect("/login?reason=configuration");
  const user = await getVerifiedUser();
  if (!user) redirect("/login");
  return user;
}
