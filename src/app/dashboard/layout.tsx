import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { AppProvider } from "@/components/providers/app-provider";
import { requirePageAccount } from "@/services/server/auth";
import { loadWorkspace } from "@/services/server/workspace";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: { default: "Área do piloto", template: "%s | AeroSpeak AI" },
  robots: { index: false, follow: false },
};
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageAccount();
  const workspace = await loadWorkspace(user);
  if (!workspace.state.profile.onboarded) redirect("/onboarding");
  return (
    <AppProvider mode="account" initialWorkspace={workspace}>
      <AppShell>{children}</AppShell>
    </AppProvider>
  );
}
export const dynamic = "force-dynamic";
