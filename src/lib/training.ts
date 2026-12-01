import type { Competency, IcaoLevel, InterviewPhase } from "@/types";

export function overallLevel(competencies: Pick<Competency, "score">[]): IcaoLevel | null {
  if (!competencies.length) return null;
  return Math.min(...competencies.map((item) => item.score)) as IcaoLevel;
}
export function afterResponse(step: number, totalSteps: number): InterviewPhase {
  return step + 1 >= totalSteps ? "completed" : "next-stage";
}
export function sessionProgress(step: number, total: number, phase: InterviewPhase) {
  if (phase === "completed") return 100;
  if (total <= 0) return 0;
  return Math.min(100, Math.round((step / total) * 100));
}
export function activityKey(id: string, week: string) {
  return `${week}:${id}`;
}
