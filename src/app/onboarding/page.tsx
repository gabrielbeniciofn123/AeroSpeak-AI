import { Onboarding } from "@/features/auth/onboarding";
import { AppProvider } from "@/components/providers/app-provider";
import { requirePageAccount } from "@/services/server/auth";
import { loadWorkspace } from "@/services/server/workspace";
export const metadata = { title: "Seu plano de voo", robots: { index: false } };
export default async function OnboardingPage() {
  const user = await requirePageAccount();
  const workspace = await loadWorkspace(user);
  return (
    <AppProvider mode="account" initialWorkspace={workspace}>
      <Onboarding />
    </AppProvider>
  );
}
export const dynamic = "force-dynamic";
