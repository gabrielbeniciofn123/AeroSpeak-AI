import type { AppState, IcaoLevel, StudyActivity, TrainingRecord } from "@/types";
import { defaultState } from "@/mocks/data";

export const STORAGE_KEY = "aerospeak.demo.v1";
const modes = [
  "complete",
  "part-1",
  "part-2",
  "part-3",
  "part-4",
  "conversation",
  "pronunciation",
  "listening",
  "atc",
];
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const stringList = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string").slice(0, 1000)
    : [];
function validRecord(value: unknown): value is TrainingRecord {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.date === "string" &&
    !Number.isNaN(Date.parse(value.date)) &&
    modes.includes(String(value.mode)) &&
    typeof value.duration === "number" &&
    value.duration >= 0 &&
    typeof value.level === "number" &&
    value.level >= 1 &&
    value.level <= 6 &&
    Number.isInteger(value.level) &&
    ["completed", "partial"].includes(String(value.status)) &&
    value.demo === true
  );
}
function validActivity(value: unknown): value is StudyActivity {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    isObject(value.title) &&
    typeof value.title.pt === "string" &&
    typeof value.title.en === "string" &&
    typeof value.day === "number" &&
    Number.isInteger(value.day) &&
    value.day >= 0 &&
    value.day <= 6 &&
    typeof value.duration === "number" &&
    value.duration > 0 &&
    value.duration <= 180 &&
    ["speaking", "listening", "vocabulary", "review"].includes(String(value.category)) &&
    typeof value.href === "string" &&
    value.href.startsWith("/dashboard/") &&
    !value.href.includes(":")
  );
}
export function parseStoredState(raw: string | null): AppState {
  if (!raw) return structuredClone(defaultState);
  try {
    const data: unknown = JSON.parse(raw);
    if (!isObject(data)) return structuredClone(defaultState);
    const profile = { ...defaultState.profile };
    if (isObject(data.profile)) {
      const p = data.profile;
      for (const key of [
        "name",
        "email",
        "experience",
        "english",
        "objective",
        "assessmentDate",
      ] as const) {
        if (typeof p[key] === "string") profile[key] = p[key].slice(0, 200);
      }
      if (
        typeof p.target === "number" &&
        Number.isInteger(p.target) &&
        p.target >= 4 &&
        p.target <= 6
      )
        profile.target = p.target as IcaoLevel;
      if (typeof p.weeklyHours === "number" && p.weeklyHours >= 1 && p.weeklyHours <= 20)
        profile.weeklyHours = p.weeklyHours;
      profile.onboarded = p.onboarded === true;
    }
    return {
      locale: data.locale === "en" ? "en" : "pt",
      theme: data.theme === "dark" ? "dark" : "light",
      sidebarCollapsed: data.sidebarCollapsed === true,
      signedIn: data.signedIn === true,
      profile,
      completedActivities: stringList(data.completedActivities),
      savedQuestions: stringList(data.savedQuestions),
      addedActivities: Array.isArray(data.addedActivities)
        ? data.addedActivities.filter(validActivity).slice(0, 100)
        : [],
      records: Array.isArray(data.records) ? data.records.filter(validRecord).slice(0, 200) : [],
      plan: ["essentials", "professional", "command"].includes(String(data.plan))
        ? (data.plan as AppState["plan"])
        : "professional",
      billingAnnual: data.billingAnnual === true,
      notifications: data.notifications !== false,
    };
  } catch {
    return structuredClone(defaultState);
  }
}
