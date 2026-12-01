begin;

create schema if not exists extensions;
create extension if not exists vector with schema extensions;

create type public.exam_mode as enum ('complete','part-1','part-2','part-3','part-4','conversation','pronunciation','listening','atc');
create type public.exam_status as enum ('in_progress','completed','partial');
create type public.sdea_part as enum ('aviation_topics','interacting_as_a_pilot','unexpected_situations','picture_description_and_discussion');
create type public.icao_competency as enum ('pronunciation','structure','vocabulary','fluency','comprehension','interaction');
create type public.evaluation_status as enum ('pending','completed','failed');
create type public.activity_category as enum ('speaking','listening','vocabulary','review');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 80),
  aviation_experience text not null default 'student' check (aviation_experience in ('student','private','commercial','airline')),
  english_level text not null default 'intermediate' check (english_level in ('beginner','intermediate','advanced')),
  target_icao smallint not null default 4 check (target_icao between 4 and 6),
  professional_goal text not null default 'first-assessment' check (professional_goal in ('first-assessment','renewal','international','confidence')),
  assessment_date date,
  weekly_hours smallint not null default 4 check (weekly_hours between 1 and 20),
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  locale text not null default 'pt' check (locale in ('pt','en')),
  theme text not null default 'light' check (theme in ('light','dark')),
  sidebar_collapsed boolean not null default false,
  activity_suggestions boolean not null default true,
  saved_question_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.exam_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode public.exam_mode not null,
  status public.exam_status not null default 'in_progress',
  session_kind text not null default 'guided' check (session_kind in ('guided','ai_exam')),
  started_at timestamptz not null default now(), finished_at timestamptz,
  duration_seconds integer generated always as (case when finished_at is null then 0 else greatest(0, extract(epoch from (finished_at - started_at))::integer) end) stored,
  recording_consent_at timestamptz,
  recording_consent_version text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(id,user_id),
  check (finished_at is null or finished_at >= started_at),
  check ((status = 'in_progress' and finished_at is null) or (status <> 'in_progress' and finished_at is not null)),
  check ((recording_consent_at is null) = (recording_consent_version is null))
);
create index exam_sessions_owner_date_idx on public.exam_sessions(user_id,started_at desc);
create table public.exam_sections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  session_id uuid not null,
  part public.sdea_part not null,
  position smallint not null check (position between 1 and 4),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key(session_id,user_id) references public.exam_sessions(id,user_id) on delete cascade,
  unique(id,user_id), unique(session_id,position)
);
create index exam_sections_owner_session_idx on public.exam_sections(user_id,session_id);
create table public.question_categories (
  id uuid primary key default gen_random_uuid(), slug text not null unique,
  name jsonb not null check (jsonb_typeof(name) = 'object'),
  is_published boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.question_bank (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.question_categories(id) on delete set null,
  part public.sdea_part not null, difficulty text not null check (difficulty in ('intermediate','advanced')),
  prompt text not null check (char_length(prompt) between 1 and 4000),
  reference_answer text not null default '', tip jsonb not null default '{}',
  source text not null default 'aerospeak-original' check (source <> 'confidential'),
  is_published boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index question_bank_part_category_idx on public.question_bank(part,category_id) where is_published;
create table public.exam_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  section_id uuid not null, question_id uuid references public.question_bank(id) on delete set null,
  prompt text not null check (char_length(prompt) between 1 and 4000),
  response_text text not null default '' check (char_length(response_text) <= 12000),
  recording_path text check (recording_path is null or recording_path like user_id::text || '/%'),
  transcript text, transcription_model_version text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key(section_id,user_id) references public.exam_sections(id,user_id) on delete cascade,
  unique(section_id,question_id)
);
create index exam_responses_owner_section_idx on public.exam_responses(user_id,section_id);
create table public.exam_evaluations (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
  session_id uuid not null,
  status public.evaluation_status not null default 'pending',
  overall_level smallint check (overall_level between 1 and 6),
  evaluator_provider text not null, evaluator_model text not null, model_version text not null,
  rubric_version text not null default 'icao-training-v1', prompt_version text,
  evidence jsonb not null default '[]' check (jsonb_typeof(evidence) = 'array'),
  observations text not null default '', recommendations jsonb not null default '[]' check (jsonb_typeof(recommendations) = 'array'),
  evaluated_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key(session_id,user_id) references public.exam_sessions(id,user_id) on delete cascade,
  unique(id,user_id), unique(session_id,model_version,rubric_version),
  check ((status = 'completed' and overall_level is not null and evaluated_at is not null) or (status <> 'completed' and overall_level is null))
);
create index exam_evaluations_owner_session_idx on public.exam_evaluations(user_id,session_id);
create table public.competency_scores (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
  evaluation_id uuid not null, competency public.icao_competency not null,
  level smallint not null check (level between 1 and 6),
  evidence jsonb not null default '[]' check (jsonb_typeof(evidence) = 'array'),
  observations text not null default '', recommendations jsonb not null default '[]' check (jsonb_typeof(recommendations) = 'array'),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key(evaluation_id,user_id) references public.exam_evaluations(id,user_id) on delete cascade,
  unique(evaluation_id,competency)
);
create index competency_scores_owner_evaluation_idx on public.competency_scores(user_id,evaluation_id);
create table public.knowledge_documents (
  id uuid primary key default gen_random_uuid(), owner_id uuid references public.profiles(id) on delete cascade,
  title text not null, storage_path text not null,
  visibility text not null default 'private' check (visibility in ('private','members','internal')),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  source text not null, license text not null, checksum text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (owner_id is null or storage_path like owner_id::text || '/%')
);
create index knowledge_documents_owner_idx on public.knowledge_documents(owner_id);
create table public.knowledge_chunks (
  id uuid primary key default gen_random_uuid(), document_id uuid not null references public.knowledge_documents(id) on delete cascade,
  position integer not null check (position >= 0), content text not null,
  embedding extensions.vector(1536), embedding_model text, embedding_model_version text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(document_id,position), check (embedding is null or embedding_model is not null)
);
create index knowledge_chunks_document_idx on public.knowledge_chunks(document_id);
create index knowledge_chunks_vector_idx on public.knowledge_chunks using hnsw(embedding extensions.vector_cosine_ops) where embedding is not null;
create table public.study_plans (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'Meu plano de estudos', weekly_goal_minutes integer not null default 240 check (weekly_goal_minutes between 1 and 1200),
  is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(id,user_id)
);
create unique index study_plan_active_owner_idx on public.study_plans(user_id) where is_active;
create table public.study_activities (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid not null, title jsonb not null check (jsonb_typeof(title) = 'object'),
  category public.activity_category not null, day_of_week smallint not null check (day_of_week between 0 and 6),
  duration_minutes smallint not null check (duration_minutes between 1 and 180),
  href text not null check (href ~ '^/dashboard/[a-z-]+(\?mode=[a-z0-9-]+)?$'),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key(plan_id,user_id) references public.study_plans(id,user_id) on delete cascade,
  unique(id,user_id)
);
create index study_activities_owner_plan_idx on public.study_activities(user_id,plan_id);
create table public.user_progress (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
  activity_id uuid not null, week_start date not null check (extract(isodow from week_start) = 1),
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key(activity_id,user_id) references public.study_activities(id,user_id) on delete cascade,
  unique(user_id,activity_id,week_start)
);
create index user_progress_owner_week_idx on public.user_progress(user_id,week_start);
create table public.subscription_plans (
  id text primary key check (id in ('essentials','professional','command')),
  name text not null, price_monthly_cents integer not null check (price_monthly_cents >= 0),
  price_annual_monthly_cents integer not null check (price_annual_monthly_cents >= 0),
  currency text not null default 'BRL' check (char_length(currency) = 3),
  features jsonb not null default '[]', is_published boolean not null default false,
  checkout_enabled boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.user_subscriptions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id text not null references public.subscription_plans(id),
  status text not null default 'inactive' check (status in ('inactive','trialing','active','past_due','canceled')),
  provider text check (provider in ('stripe','mercadopago')), provider_subscription_id text unique,
  current_period_end timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index user_subscriptions_owner_idx on public.user_subscriptions(user_id);
create unique index user_subscription_live_owner_idx on public.user_subscriptions(user_id) where status in ('active','trialing','past_due');

create function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end; $$;
do $$ declare t text; begin
  foreach t in array array['profiles','user_preferences','exam_sessions','exam_sections','exam_responses','exam_evaluations','competency_scores','question_categories','question_bank','knowledge_documents','knowledge_chunks','study_plans','study_activities','user_progress','subscription_plans','user_subscriptions'] loop
    execute format('create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()',t);
  end loop;
end $$;

create function public.initialize_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id,full_name) values(new.id,left(coalesce(new.raw_user_meta_data->>'full_name',''),80));
  insert into public.user_preferences(user_id) values(new.id);
  insert into public.study_plans(user_id) values(new.id);
  return new;
end; $$;
revoke all on function public.initialize_user() from public,anon,authenticated;
create trigger on_aerospeak_user_created after insert on auth.users for each row execute function public.initialize_user();

-- Backfill existing Auth users without inserting sample progress, sessions, or evaluations.
insert into public.profiles(id,full_name) select id,left(coalesce(raw_user_meta_data->>'full_name',''),80) from auth.users on conflict(id) do nothing;
insert into public.user_preferences(user_id) select id from public.profiles on conflict(user_id) do nothing;
insert into public.study_plans(user_id) select id from public.profiles p where not exists(select 1 from public.study_plans s where s.user_id = p.id and s.is_active);

create function public.enforce_icao_level() returns trigger language plpgsql security definer set search_path = '' as $$
declare n integer; minimum smallint;
begin
  if new.status = 'completed' then
    select count(*),min(level) into n,minimum from public.competency_scores where evaluation_id = new.id;
    if n <> 6 then raise exception 'A completed evaluation requires all six ICAO competencies'; end if;
    new.overall_level := minimum; new.evaluated_at := coalesce(new.evaluated_at,now());
  else new.overall_level := null; end if;
  return new;
end; $$;
create trigger enforce_icao_level before insert or update on public.exam_evaluations for each row execute function public.enforce_icao_level();
create function public.refresh_icao_level() returns trigger language plpgsql security definer set search_path = '' as $$
declare target uuid; n integer;
begin
  target := case when tg_op = 'DELETE' then old.evaluation_id else new.evaluation_id end;
  select count(*) into n from public.competency_scores where evaluation_id = target;
  update public.exam_evaluations set status = case when n <> 6 and status = 'completed' then 'pending'::public.evaluation_status else status end where id = target;
  if tg_op = 'UPDATE' and old.evaluation_id <> new.evaluation_id then
    select count(*) into n from public.competency_scores where evaluation_id = old.evaluation_id;
    update public.exam_evaluations set status = case when n <> 6 and status = 'completed' then 'pending'::public.evaluation_status else status end where id = old.evaluation_id;
  end if;
  return null;
end; $$;
create trigger refresh_icao_level after insert or update or delete on public.competency_scores for each row execute function public.refresh_icao_level();

commit;
