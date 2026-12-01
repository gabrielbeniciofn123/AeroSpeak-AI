import type { AppState } from "@/types";

export function emptyAppState(): AppState {
  return {
    locale: "pt",
    theme: "light",
    sidebarCollapsed: false,
    signedIn: false,
    profile: {
      name: "",
      email: "",
      experience: "student",
      english: "intermediate",
      target: 4,
      objective: "first-assessment",
      assessmentDate: "",
      weeklyHours: 4,
      onboarded: false,
    },
    completedActivities: [],
    savedQuestions: [],
    addedActivities: [],
    records: [],
    plan: "essentials",
    billingAnnual: false,
    notifications: true,
  };
}
