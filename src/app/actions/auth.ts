"use server";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAppOrigin, isBackendConfigured } from "@/config/environment";
import {
  deleteAccountSchema,
  emailSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from "@/lib/validation";
import { safeNextPath } from "@/lib/security";
import { getVerifiedUser } from "@/services/server/auth";
import { removePersonalStorage } from "@/services/server/storage";

export type AuthResult =
  { ok: true; next?: string; confirmation?: boolean } | { ok: false; error: string };
const unavailable: AuthResult = { ok: false, error: "backend_not_configured" };
function authError(code?: string): AuthResult {
  return {
    ok: false,
    error:
      code === "email_not_confirmed"
        ? "email_not_confirmed"
        : code === "over_email_send_rate_limit" || code === "over_request_rate_limit"
          ? "rate_limited"
          : code === "weak_password"
            ? "weak_password"
            : "authentication_failed",
  };
}
export async function signUpAction(input: unknown): Promise<AuthResult> {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid_fields" };
  if (!isBackendConfigured()) return unavailable;
  try {
    const client = await createSupabaseServerClient();
    const { name, email, password } = parsed.data;
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
        emailRedirectTo: `${getAppOrigin()}/auth/callback?next=/onboarding`,
      },
    });
    if (error) return authError(error.code);
    // Even when email confirmation is disabled upstream, do not auto-log in on signup.
    if (data.session) await client.auth.signOut({ scope: "local" });
    return { ok: true, confirmation: true };
  } catch {
    return { ok: false, error: "service_unavailable" };
  }
}
export async function signInAction(input: unknown, next?: string): Promise<AuthResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid_fields" };
  if (!isBackendConfigured()) return unavailable;
  try {
    const client = await createSupabaseServerClient();
    const { data, error } = await client.auth.signInWithPassword(parsed.data);
    if (error) return authError(error.code);
    if (!data.user.email_confirmed_at) {
      await client.auth.signOut({ scope: "local" });
      return { ok: false, error: "email_not_confirmed" };
    }
    const { data: profile, error: profileError } = await client
      .from("profiles")
      .select("onboarding_completed_at")
      .eq("id", data.user.id)
      .single();
    if (profileError) return { ok: false, error: "workspace_unavailable" };
    return {
      ok: true,
      next: profile?.onboarding_completed_at ? safeNextPath(next) : "/onboarding",
    };
  } catch {
    return { ok: false, error: "service_unavailable" };
  }
}
export async function requestPasswordResetAction(input: unknown): Promise<AuthResult> {
  const parsed = emailSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid_fields" };
  if (!isBackendConfigured()) return unavailable;
  try {
    const client = await createSupabaseServerClient();
    const { error } = await client.auth.resetPasswordForEmail(parsed.data, {
      redirectTo: `${getAppOrigin()}/auth/callback?intent=recovery`,
    });
    if (error) return authError(error.code);
    return { ok: true, confirmation: true };
  } catch {
    return { ok: false, error: "service_unavailable" };
  }
}
export async function resendConfirmationAction(input: unknown): Promise<AuthResult> {
  const parsed = emailSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid_fields" };
  if (!isBackendConfigured()) return unavailable;
  try {
    const client = await createSupabaseServerClient();
    const { error } = await client.auth.resend({
      type: "signup",
      email: parsed.data,
      options: { emailRedirectTo: `${getAppOrigin()}/auth/callback?next=/onboarding` },
    });
    return error ? authError(error.code) : { ok: true, confirmation: true };
  } catch {
    return { ok: false, error: "service_unavailable" };
  }
}
export async function updatePasswordAction(input: unknown): Promise<AuthResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid_fields" };
  if (!isBackendConfigured()) return unavailable;
  try {
    const user = await getVerifiedUser();
    const store = await cookies();
    if (!user || store.get("aerospeak-recovery")?.value !== user.id)
      return { ok: false, error: "recovery_required" };
    const client = await createSupabaseServerClient();
    const { error } = await client.auth.updateUser({ password: parsed.data.password });
    if (error) return authError(error.code);
    store.delete("aerospeak-recovery");
    await client.auth.signOut({ scope: "global" });
    return { ok: true, next: "/login" };
  } catch {
    return { ok: false, error: "service_unavailable" };
  }
}
export async function signOutAction(): Promise<AuthResult> {
  if (!isBackendConfigured()) return unavailable;
  try {
    const client = await createSupabaseServerClient();
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) return { ok: false, error: "service_unavailable" };
    (await cookies()).delete("aerospeak-recovery");
    return { ok: true, next: "/login" };
  } catch {
    return { ok: false, error: "service_unavailable" };
  }
}
export async function deleteAccountAction(input: unknown): Promise<AuthResult> {
  const parsed = deleteAccountSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid_fields" };
  if (!isBackendConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    return { ok: false, error: "deletion_not_configured" };
  try {
    const user = await getVerifiedUser();
    if (!user?.email) return { ok: false, error: "authentication_required" };
    const client = await createSupabaseServerClient();
    const { data, error } = await client.auth.signInWithPassword({
      email: user.email,
      password: parsed.data.password,
    });
    if (error || data.user?.id !== user.id) return authError();
    const admin = createSupabaseAdminClient();
    await removePersonalStorage(admin, user.id);
    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
    if (deleteError) return { ok: false, error: "deletion_failed" };
    await client.auth.signOut({ scope: "local" });
    const store = await cookies();
    store
      .getAll()
      .filter((c) => c.name.startsWith("sb-") || c.name === "aerospeak-recovery")
      .forEach((c) => store.delete(c.name));
    return { ok: true, next: "/login?deleted=1" };
  } catch {
    return { ok: false, error: "deletion_failed" };
  }
}
