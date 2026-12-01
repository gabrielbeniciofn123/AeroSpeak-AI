/** Schema contract for supabase/migrations. Regenerate with `supabase gen types typescript`. */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
export type SdeaPart =
  | "aviation_topics"
  | "interacting_as_a_pilot"
  | "unexpected_situations"
  | "picture_description_and_discussion";
export type CompetencyName =
  "pronunciation" | "structure" | "vocabulary" | "fluency" | "comprehension" | "interaction";
export type ExamMode =
  | "complete"
  | "part-1"
  | "part-2"
  | "part-3"
  | "part-4"
  | "conversation"
  | "pronunciation"
  | "listening"
  | "atc";
type Timestamps = { created_at: string; updated_at: string };
export type ProfileRow = Timestamps & {
  id: string;
  full_name: string;
  aviation_experience: string;
  english_level: string;
  target_icao: number;
  professional_goal: string;
  assessment_date: string | null;
  weekly_hours: number;
  onboarding_completed_at: string | null;
};
export type PreferencesRow = Timestamps & {
  user_id: string;
  locale: string;
  theme: string;
  sidebar_collapsed: boolean;
  activity_suggestions: boolean;
  saved_question_ids: string[];
};
export type SessionRow = Timestamps & {
  id: string;
  user_id: string;
  mode: ExamMode;
  status: "in_progress" | "completed" | "partial";
  session_kind: "guided" | "ai_exam";
  started_at: string;
  finished_at: string | null;
  duration_seconds: number;
  recording_consent_at: string | null;
  recording_consent_version: string | null;
};
export type SectionRow = Timestamps & {
  id: string;
  user_id: string;
  session_id: string;
  part: SdeaPart;
  position: number;
};
export type ResponseRow = Timestamps & {
  id: string;
  user_id: string;
  section_id: string;
  question_id: string | null;
  prompt: string;
  response_text: string;
  recording_path: string | null;
  transcript: string | null;
  transcription_model_version: string | null;
};
export type EvaluationRow = Timestamps & {
  id: string;
  user_id: string;
  session_id: string;
  status: "pending" | "completed" | "failed";
  overall_level: number | null;
  evaluator_provider: string;
  evaluator_model: string;
  model_version: string;
  rubric_version: string;
  prompt_version: string | null;
  evidence: Json;
  observations: string;
  recommendations: Json;
  evaluated_at: string | null;
};
export type ScoreRow = Timestamps & {
  id: string;
  user_id: string;
  evaluation_id: string;
  competency: CompetencyName;
  level: number;
  evidence: Json;
  observations: string;
  recommendations: Json;
};
export type CategoryRow = Timestamps & {
  id: string;
  slug: string;
  name: Json;
  is_published: boolean;
};
export type QuestionRow = Timestamps & {
  id: string;
  category_id: string | null;
  part: SdeaPart;
  difficulty: "intermediate" | "advanced";
  prompt: string;
  reference_answer: string;
  tip: Json;
  source: string;
  is_published: boolean;
};
export type DocumentRow = Timestamps & {
  id: string;
  owner_id: string | null;
  title: string;
  storage_path: string;
  visibility: "private" | "members" | "internal";
  status: "draft" | "published" | "archived";
  source: string;
  license: string;
  checksum: string | null;
  metadata: Json;
};
export type ChunkRow = Timestamps & {
  id: string;
  document_id: string;
  position: number;
  content: string;
  embedding: string | null;
  embedding_model: string | null;
  embedding_model_version: string | null;
  metadata: Json;
};
export type StudyPlanRow = Timestamps & {
  id: string;
  user_id: string;
  title: string;
  weekly_goal_minutes: number;
  is_active: boolean;
};
export type ActivityRow = Timestamps & {
  id: string;
  user_id: string;
  plan_id: string;
  title: Json;
  category: "speaking" | "listening" | "vocabulary" | "review";
  day_of_week: number;
  duration_minutes: number;
  href: string;
};
export type ProgressRow = Timestamps & {
  id: string;
  user_id: string;
  activity_id: string;
  week_start: string;
  completed_at: string;
};
export type PlanRow = Timestamps & {
  id: string;
  name: string;
  price_monthly_cents: number;
  price_annual_monthly_cents: number;
  currency: string;
  features: Json;
  is_published: boolean;
  checkout_enabled: boolean;
};
export type SubscriptionRow = Timestamps & {
  id: string;
  user_id: string;
  plan_id: string;
  status: "inactive" | "trialing" | "active" | "past_due" | "canceled";
  provider: string | null;
  provider_subscription_id: string | null;
  current_period_end: string | null;
};
type Table<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: Partial<Row> & Pick<Row, Required>;
  Update: Partial<Row>;
  Relationships: [];
};
export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow, "id">;
      user_preferences: Table<PreferencesRow, "user_id">;
      exam_sessions: Table<SessionRow, "user_id" | "mode">;
      exam_sections: Table<SectionRow, "user_id" | "session_id" | "part" | "position">;
      exam_responses: Table<ResponseRow, "user_id" | "section_id" | "prompt">;
      exam_evaluations: Table<
        EvaluationRow,
        "user_id" | "session_id" | "evaluator_provider" | "evaluator_model" | "model_version"
      >;
      competency_scores: Table<ScoreRow, "user_id" | "evaluation_id" | "competency" | "level">;
      question_categories: Table<CategoryRow, "slug" | "name">;
      question_bank: Table<QuestionRow, "part" | "difficulty" | "prompt">;
      knowledge_documents: Table<DocumentRow, "title" | "storage_path" | "source" | "license">;
      knowledge_chunks: Table<ChunkRow, "document_id" | "position" | "content">;
      study_plans: Table<StudyPlanRow, "user_id">;
      study_activities: Table<
        ActivityRow,
        "user_id" | "plan_id" | "title" | "category" | "day_of_week" | "duration_minutes" | "href"
      >;
      user_progress: Table<ProgressRow, "user_id" | "activity_id" | "week_start">;
      subscription_plans: Table<
        PlanRow,
        "id" | "name" | "price_monthly_cents" | "price_annual_monthly_cents"
      >;
      user_subscriptions: Table<SubscriptionRow, "user_id" | "plan_id">;
    };
    Views: { [_ in never]: never };
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      start_guided_session: { Args: { requested_mode: ExamMode }; Returns: string };
      save_profile_and_goal: { Args: { profile_data: Json }; Returns: undefined };
      match_knowledge_chunks: {
        Args: { query_embedding: string; match_count?: number };
        Returns: { id: string; document_id: string; content: string; similarity: number }[];
      };
    };
    Enums: {
      sdea_part: SdeaPart;
      icao_competency: CompetencyName;
      exam_mode: ExamMode;
      exam_status: SessionRow["status"];
      evaluation_status: EvaluationRow["status"];
      activity_category: ActivityRow["category"];
    };
    CompositeTypes: { [_ in never]: never };
  };
};
