export type Locale = "pt" | "en";
export type Localized = { pt: string; en: string };
export type Theme = "light" | "dark";
export type IcaoLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type PlanId = "essentials" | "professional" | "command";
export type SimulationId =
  | "complete"
  | "part-1"
  | "part-2"
  | "part-3"
  | "part-4"
  | "conversation"
  | "pronunciation"
  | "listening"
  | "atc";
export type InterviewPhase =
  | "preparation"
  | "connecting"
  | "examiner-speaking"
  | "waiting"
  | "candidate-speaking"
  | "processing"
  | "next-stage"
  | "completed"
  | "connection-error";
export interface Competency {
  id: string;
  name: string;
  label: Localized;
  score: IcaoLevel;
  previous: IcaoLevel;
  description: Localized;
  feedback: Localized;
}
export interface Simulation {
  id: SimulationId;
  title: Localized;
  subtitle: string;
  description: Localized;
  duration: number;
  difficulty: "guided" | "intermediate" | "advanced";
  icon: "plane" | "radio" | "alert" | "image" | "message" | "mic" | "headphones";
  category: "exam" | "practice";
}
export interface Profile {
  name: string;
  email: string;
  experience: string;
  english: string;
  target: IcaoLevel;
  objective: string;
  assessmentDate: string;
  weeklyHours: number;
  onboarded: boolean;
}
export interface TrainingRecord {
  id: string;
  date: string;
  mode: SimulationId;
  duration: number;
  level: IcaoLevel | null;
  status: "in_progress" | "completed" | "partial";
  demo: boolean;
}
export interface StudyActivity {
  id: string;
  title: Localized;
  category: "speaking" | "listening" | "vocabulary" | "review";
  day: number;
  duration: number;
  href: string;
}
export interface Question {
  id: string;
  part: number;
  difficulty: "intermediate" | "advanced";
  topic: Localized;
  prompt: string;
  answer: string;
  tip: Localized;
}
export interface AppState {
  locale: Locale;
  theme: Theme;
  sidebarCollapsed: boolean;
  signedIn: boolean;
  profile: Profile;
  completedActivities: string[];
  savedQuestions: string[];
  addedActivities: StudyActivity[];
  records: TrainingRecord[];
  plan: PlanId;
  billingAnnual: boolean;
  notifications: boolean;
}
export type AppMode = "public" | "demo" | "account";
export interface WorkspaceData {
  state: AppState;
  userId: string;
  questions: Question[];
  evaluations: import("./database").EvaluationRow[];
  scores: import("./database").ScoreRow[];
  subscription: import("./database").SubscriptionRow | null;
}
