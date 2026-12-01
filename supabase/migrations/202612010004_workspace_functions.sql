begin;
create function public.start_guided_session(requested_mode public.exam_mode) returns uuid language plpgsql security invoker set search_path = '' as $$
declare session uuid; parts public.sdea_part[]; p public.sdea_part; position integer := 0;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  parts := case requested_mode
    when 'complete' then array['aviation_topics','interacting_as_a_pilot','unexpected_situations','picture_description_and_discussion']::public.sdea_part[]
    when 'part-2' then array['interacting_as_a_pilot']::public.sdea_part[]
    when 'part-3' then array['unexpected_situations']::public.sdea_part[]
    when 'part-4' then array['picture_description_and_discussion']::public.sdea_part[]
    when 'atc' then array['interacting_as_a_pilot']::public.sdea_part[]
    when 'listening' then array['interacting_as_a_pilot']::public.sdea_part[]
    else array['aviation_topics']::public.sdea_part[] end;
  insert into public.exam_sessions(user_id,mode,session_kind) values(auth.uid(),requested_mode,'guided') returning id into session;
  foreach p in array parts loop
    position := position + 1;
    insert into public.exam_sections(user_id,session_id,part,position) values(auth.uid(),session,p,position);
  end loop;
  return session;
end; $$;
revoke all on function public.start_guided_session(public.exam_mode) from public,anon;
grant execute on function public.start_guided_session(public.exam_mode) to authenticated,service_role;

create or replace function public.finish_guided_session() returns trigger language plpgsql set search_path = '' as $$
begin
  if old.status <> 'in_progress' and (new.status <> old.status or new.finished_at is distinct from old.finished_at) then raise exception 'A finished session cannot be reopened or retimed'; end if;
  if old.status='in_progress' and new.status <> 'in_progress' then
    if new.status='completed' and new.session_kind='guided' and (
      (select count(*) from public.exam_sections s where s.session_id=new.id) <> case when new.mode='complete' then 4 else 1 end
      or exists(select 1 from public.exam_sections s where s.session_id=new.id and not exists(select 1 from public.exam_responses r where r.section_id=s.id and char_length(trim(r.response_text)) > 0))
    ) then raise exception 'Answer every section before completing the practice'; end if;
    new.finished_at := clock_timestamp();
  end if;
  return new;
end; $$;

create function public.save_profile_and_goal(profile_data jsonb) returns void language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  update public.profiles set full_name=profile_data->>'name',aviation_experience=profile_data->>'experience',english_level=profile_data->>'english',target_icao=(profile_data->>'target')::smallint,professional_goal=profile_data->>'objective',assessment_date=nullif(profile_data->>'assessmentDate','')::date,weekly_hours=(profile_data->>'weeklyHours')::smallint,onboarding_completed_at=case when (profile_data->>'onboarded')::boolean then coalesce(onboarding_completed_at,now()) else onboarding_completed_at end where id=auth.uid();
  if not found then raise exception 'Profile not provisioned'; end if;
  update public.study_plans set weekly_goal_minutes=(profile_data->>'weeklyHours')::integer*60 where user_id=auth.uid() and is_active;
end; $$;
revoke all on function public.save_profile_and_goal(jsonb) from public,anon;
grant execute on function public.save_profile_and_goal(jsonb) to authenticated,service_role;
commit;
