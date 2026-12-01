import { notFound } from "next/navigation";
import { AppProvider } from "@/components/providers/app-provider";
import { AppShell } from "@/components/layout/app-shell";
import { Overview } from "@/features/dashboard/overview";
import { Catalog } from "@/features/training/catalog";
import { InterviewRoom } from "@/features/examiner/interview-room";
import { QuestionBank } from "@/features/training/question-bank";
import { Listening } from "@/features/training/listening";
import { StudyPlan } from "@/features/study/study-plan";
import { PerformanceReport } from "@/features/performance/report";
import { SessionHistory } from "@/features/performance/history";
import { Settings } from "@/features/settings/settings";
import { Subscription } from "@/features/billing/subscription";
import { Onboarding } from "@/features/auth/onboarding";

export const metadata = {
  title: "Demonstração | AeroSpeak AI",
  robots: { index: false, follow: false },
};
export default async function DemoPage({ params }: { params: Promise<{ path?: string[] }> }) {
  const path = (await params).path?.join("/") ?? "dashboard";
  if (path === "onboarding")
    return (
      <AppProvider mode="demo">
        <Onboarding />
      </AppProvider>
    );
  const pages: Record<string, React.ReactNode> = {
    dashboard: <Overview />,
    "dashboard/simulations": <Catalog />,
    "dashboard/training": <Catalog training />,
    "dashboard/examiner": <InterviewRoom />,
    "dashboard/questions": <QuestionBank />,
    "dashboard/listening": <Listening />,
    "dashboard/study-plan": <StudyPlan />,
    "dashboard/performance": <PerformanceReport />,
    "dashboard/history": <SessionHistory />,
    "dashboard/settings": <Settings />,
    "dashboard/subscription": <Subscription />,
  };
  if (!pages[path]) notFound();
  return (
    <AppProvider mode="demo">
      <AppShell>{pages[path]}</AppShell>
    </AppProvider>
  );
}
