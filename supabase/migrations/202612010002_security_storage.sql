begin;
grant usage on schema extensions to authenticated,service_role;

create function public.is_admin() returns boolean language sql stable set search_path = '' as $$
  select coalesce((auth.jwt()->'app_metadata'->>'role') = 'admin',false);
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated,service_role;

do $$ declare t text; begin
  foreach t in array array['profiles','user_preferences','exam_sessions','exam_sections','exam_responses','exam_evaluations','competency_scores','question_categories','question_bank','knowledge_documents','knowledge_chunks','study_plans','study_activities','user_progress','subscription_plans','user_subscriptions'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon,authenticated',t);
    execute format('grant all on public.%I to service_role',t);
  end loop;
  foreach t in array array['profiles','user_preferences','exam_sessions','exam_sections','exam_responses','exam_evaluations','competency_scores','study_plans','study_activities','user_progress','user_subscriptions'] loop
    execute format('grant select on public.%I to authenticated',t);
    execute format('create policy own_select on public.%I for select to authenticated using (%I = (select auth.uid()))',t,case when t = 'profiles' then 'id' else 'user_id' end);
  end loop;
end $$;

grant update(full_name,aviation_experience,english_level,target_icao,professional_goal,assessment_date,weekly_hours,onboarding_completed_at) on public.profiles to authenticated;
create policy own_update on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
grant update(locale,theme,sidebar_collapsed,activity_suggestions,saved_question_ids) on public.user_preferences to authenticated;
create policy own_update on public.user_preferences for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant insert(user_id,mode,session_kind) on public.exam_sessions to authenticated;
grant update(status,finished_at,recording_consent_at,recording_consent_version) on public.exam_sessions to authenticated;
create policy own_insert on public.exam_sessions for insert to authenticated with check (user_id = (select auth.uid()) and session_kind = 'guided' and status = 'in_progress');
create policy own_update on public.exam_sessions for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant insert(user_id,session_id,part,position) on public.exam_sections to authenticated;
create policy own_insert on public.exam_sections for insert to authenticated with check (user_id = (select auth.uid()) and exists(select 1 from public.exam_sessions s where s.id = session_id and s.user_id = (select auth.uid()) and s.status = 'in_progress'));
grant insert(user_id,section_id,question_id,prompt,response_text,recording_path), update(response_text) on public.exam_responses to authenticated;
create policy own_insert on public.exam_responses for insert to authenticated with check (user_id = (select auth.uid()) and exists(select 1 from public.exam_sections s join public.exam_sessions e on e.id=s.session_id where s.id=section_id and e.status='in_progress'));
create policy own_update on public.exam_responses for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and exists(select 1 from public.exam_sections s join public.exam_sessions e on e.id=s.session_id where s.id=section_id and e.status='in_progress'));

-- Reports/scores/subscriptions are read-only to account holders. Only trusted
-- server jobs using service_role may evaluate, issue entitlements or bill.
-- No policy grants INSERT/UPDATE/DELETE to authenticated on these three tables.

grant select,insert,update,delete on public.study_plans,public.study_activities,public.user_progress to authenticated;
do $$ declare t text; begin
  foreach t in array array['study_plans','study_activities','user_progress'] loop
    execute format('create policy own_insert on public.%I for insert to authenticated with check (user_id = (select auth.uid()))',t);
    execute format('create policy own_update on public.%I for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',t);
    execute format('create policy own_delete on public.%I for delete to authenticated using (user_id = (select auth.uid()))',t);
  end loop;
end $$;

grant select on public.question_categories,public.question_bank,public.knowledge_documents,public.knowledge_chunks to authenticated;
grant insert,update,delete on public.question_categories,public.question_bank,public.knowledge_documents,public.knowledge_chunks,public.subscription_plans to authenticated;
create policy published_categories on public.question_categories for select to authenticated using (is_published or (select public.is_admin()));
create policy published_questions on public.question_bank for select to authenticated using ((is_published and (category_id is null or exists(select 1 from public.question_categories c where c.id=category_id and c.is_published))) or (select public.is_admin()));
create policy allowed_documents on public.knowledge_documents for select to authenticated using (owner_id=(select auth.uid()) or (visibility='members' and status='published') or (select public.is_admin()));
create policy allowed_chunks on public.knowledge_chunks for select to authenticated using (exists(select 1 from public.knowledge_documents d where d.id=document_id));
grant select on public.subscription_plans to anon,authenticated;
create policy published_plans on public.subscription_plans for select to anon,authenticated using (is_published);
do $$ declare t text; begin
  foreach t in array array['question_categories','question_bank','knowledge_documents','knowledge_chunks','subscription_plans'] loop
    execute format('create policy admin_insert on public.%I for insert to authenticated with check ((select public.is_admin()))',t);
    execute format('create policy admin_update on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',t);
    execute format('create policy admin_delete on public.%I for delete to authenticated using ((select public.is_admin()))',t);
  end loop;
end $$;

create function public.guard_response_recording() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.recording_path is not null and not exists(
    select 1 from public.exam_sections s join public.exam_sessions e on e.id=s.session_id
    where s.id=new.section_id and e.user_id=new.user_id and e.recording_consent_at is not null
      and new.recording_path like e.user_id::text || '/' || e.id::text || '/%'
  ) then raise exception 'Explicit recording consent is required'; end if;
  if new.question_id is not null and not exists(
    select 1 from public.question_bank q join public.exam_sections s on s.id=new.section_id
    where q.id=new.question_id and q.part=s.part and q.is_published
  ) then raise exception 'Question does not match this exam section'; end if;
  return new;
end; $$;
create trigger guard_response_recording before insert or update on public.exam_responses for each row execute function public.guard_response_recording();

create function public.finish_guided_session() returns trigger language plpgsql set search_path = '' as $$
begin
  if old.status <> 'in_progress' and (new.status <> old.status or new.finished_at is distinct from old.finished_at) then
    raise exception 'A finished session cannot be reopened or retimed';
  end if;
  if old.status='in_progress' and new.status <> 'in_progress' then new.finished_at := clock_timestamp(); end if;
  return new;
end; $$;
create trigger finish_guided_session before update on public.exam_sessions for each row execute function public.finish_guided_session();

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
  ('recordings','recordings',false,52428800,array['audio/webm','audio/wav','audio/mpeg','audio/mp4','video/webm']),
  ('documents','documents',false,20971520,array['application/pdf','text/plain','text/markdown'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

create policy recording_read on storage.objects for select to authenticated using (
  bucket_id='recordings' and (storage.foldername(name))[1]=(select auth.uid())::text
  and exists(select 1 from public.exam_sessions s where s.id::text=(storage.foldername(name))[2] and s.user_id=(select auth.uid()) and s.recording_consent_at is not null)
);
create policy recording_upload_with_consent on storage.objects for insert to authenticated with check (
  bucket_id='recordings' and (storage.foldername(name))[1]=(select auth.uid())::text
  and exists(select 1 from public.exam_sessions s where s.id::text=(storage.foldername(name))[2] and s.user_id=(select auth.uid()) and s.status='in_progress' and s.recording_consent_at is not null)
);
create policy recording_delete on storage.objects for delete to authenticated using (bucket_id='recordings' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy document_read on storage.objects for select to authenticated using (
  bucket_id='documents' and exists(select 1 from public.knowledge_documents d where d.storage_path=name and (d.owner_id=(select auth.uid()) or (select public.is_admin())))
);
create policy document_admin_insert on storage.objects for insert to authenticated with check (bucket_id='documents' and (select public.is_admin()));
create policy document_delete on storage.objects for delete to authenticated using (bucket_id='documents' and ((storage.foldername(name))[1]=(select auth.uid())::text or (select public.is_admin())));

-- Search preserves caller RLS. No privileged SECURITY DEFINER bypass for RAG.
create function public.match_knowledge_chunks(query_embedding extensions.vector(1536),match_count integer default 5)
returns table(id uuid,document_id uuid,content text,similarity double precision)
language sql stable security invoker set search_path = '' as $$
  select c.id,c.document_id,c.content,1-(c.embedding operator(extensions.<=>) query_embedding)
  from public.knowledge_chunks c where c.embedding is not null
  order by c.embedding operator(extensions.<=>) query_embedding limit least(greatest(match_count,1),20);
$$;
revoke all on function public.match_knowledge_chunks(extensions.vector,integer) from public,anon;
grant execute on function public.match_knowledge_chunks(extensions.vector,integer) to authenticated,service_role;
revoke all on function public.enforce_icao_level(),public.refresh_icao_level(),public.guard_response_recording(),public.finish_guided_session(),public.touch_updated_at() from public,anon,authenticated;

commit;
