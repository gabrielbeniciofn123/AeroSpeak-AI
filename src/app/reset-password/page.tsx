import { cookies } from "next/headers";
import { isBackendConfigured } from "@/config/environment";
import { getVerifiedUser } from "@/services/server/auth";
import { AuthScreen } from "@/features/auth/auth-screen";
export const metadata = { title: "Redefinir senha", robots: { index: false } };
export default async function ResetPage() {
  const user = await getVerifiedUser();
  const canReset = !!user && (await cookies()).get("aerospeak-recovery")?.value === user.id;
  return <AuthScreen configured={isBackendConfigured()} canReset={canReset} mode="reset" />;
}
export const dynamic = "force-dynamic";
