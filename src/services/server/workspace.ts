import "server-only";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { emptyAppState } from "@/lib/empty-state";
import type { IcaoLevel, Localized, Question, WorkspaceData } from "@/types";
import type { Json, SdeaPart } from "@/types/database";
import { ServiceError } from "./errors";

const partNumber: Record<SdeaPart, number> = {
  aviation_topics: 1,
  interacting_as_a_pilot: 2,
  unexpected_situations: 3,
  picture_description_and_discussion: 4,
};
export function localized(value: Json, fallback = ""): Localized {
  if (value && typeof value === "object" && !Array.isArray(value))
    return {
      pt: typeof value.pt === "string" ? value.pt : fallback,
      en: typeof value.en === "string" ? value.en : fallback,
    };
  return { pt: fallback, en: fallback };
}
export async function loadWorkspace(user: User): Promise<WorkspaceData> {
  const client = await createSupabaseServerClient();
  const [
    profile,
    prefs,
    sessions,
    activities,
    progress,
    evaluations,
    scores,
    questions,
    categories,
    subscriptions,
  ] = await Promise.all([
    client.from("profiles").select("*").eq("id", user.id).single(),
    client.from("user_preferences").select("*").eq("user_id", user.id).single(),
    client
      .from("exam_sessions")
      .select("*")
      .eq("user_id", user.id)
      .order("started_at", { ascending: false })
      .limit(200),
    client
      .from("study_activities")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at")
      .limit(500),
    client.from("user_progress").select("*").eq("user_id", user.id).limit(2000),
    client
      .from("exam_evaluations")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(200),
    client.from("competency_scores").select("*").eq("user_id", user.id).limit(1200),
    client
      .from("question_bank")
      .select("*")
      .eq("is_published", true)
      .order("created_at")
      .limit(500),
    client.from("question_categories").select("*").eq("is_published", true),
    client
      .from("user_subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1),
  ]);
  if (
    [
      profile,
      prefs,
      sessions,
      activities,
      progress,
      evaluations,
      scores,
      questions,
      categories,
      subscriptions,
    ].some((result) => result.error)
  )
    throw new ServiceError("workspace_unavailable", 503);
  const p = profile.data!;
  const pref = prefs.data!;
  const state = emptyAppState();
  state.signedIn = true;
  state.profile = {
    name: p.full_name,
    email: user.email ?? "",
    experience: p.aviation_experience,
    english: p.english_level,
    target: p.target_icao as IcaoLevel,
    objective: p.professional_goal,
    assessmentDate: p.assessment_date ?? "",
    weeklyHours: p.weekly_hours,
    onboarded: !!p.onboarding_completed_at,
  };
  state.locale = pref.locale === "en" ? "en" : "pt";
  state.theme = pref.theme === "dark" ? "dark" : "light";
  state.sidebarCollapsed = pref.sidebar_collapsed;
  state.notifications = pref.activity_suggestions;
  state.savedQuestions = pref.saved_question_ids;
  state.completedActivities = (progress.data ?? []).map(
    (item) => `${item.week_start}:${item.activity_id}`,
  );
  state.addedActivities = (activities.data ?? []).map((item) => ({
    id: item.id,
    title: localized(item.title),
    category: item.category,
    day: item.day_of_week,
    duration: item.duration_minutes,
    href: item.href,
  }));
  state.records = (sessions.data ?? []).map((item) => ({
    id: item.id,
    date: item.started_at,
    mode: item.mode,
    duration: Math.round(item.duration_seconds / 6) / 10,
    level: (evaluations.data?.find((e) => e.session_id === item.id && e.status === "completed")
      ?.overall_level ?? null) as IcaoLevel | null,
    status: item.status,
    demo: false,
  }));
  const questionList: Question[] = (questions.data ?? []).map((item) => ({
    id: item.id,
    part: partNumber[item.part],
    difficulty: item.difficulty,
    topic: localized(
      categories.data?.find((category) => category.id === item.category_id)?.name ?? null,
    ),
    prompt: item.prompt,
    answer: item.reference_answer,
    tip: localized(item.tip),
  }));
  return {
    state,
    userId: user.id,
    questions: questionList,
    evaluations: evaluations.data ?? [],
    scores: scores.data ?? [],
    subscription: subscriptions.data?.[0] ?? null,
  };
}
