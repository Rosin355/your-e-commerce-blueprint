ALTER TABLE public.marco_editor_usage DROP CONSTRAINT marco_editor_pilot_yucca_owner_only;
ALTER TABLE public.marco_editor_usage ADD CONSTRAINT marco_editor_pilot_owner_only
  CHECK (actor = '7c7cf913-b565-4931-9bc9-7f9b82e2be92'::uuid) NOT VALID;
ALTER TABLE public.marco_editor_budget DROP CONSTRAINT marco_botanical_trial_complete;
ALTER TABLE public.marco_editor_budget ADD CONSTRAINT marco_botanical_trial_complete CHECK (
  num_nonnulls(botanical_trial_actor, botanical_trial_draft, botanical_trial_until) = 0 or
  (botanical_trial_actor is not null and botanical_trial_until is not null and (
    (botanical_trial_draft is not null and botanical_day_calls <= 1 and botanical_month_calls <= 1) or
    (botanical_trial_draft is null and botanical_trial_actor = '7c7cf913-b565-4931-9bc9-7f9b82e2be92'::uuid
       and botanical_day_calls <= 2 and botanical_month_calls <= 6))));
create or replace function public.marco_editor_reserve(p_key uuid,p_actor uuid,p_target uuid,p_session uuid,p_op text,p_input_bound int,p_model text,p_context_hash text default null)
returns integer language plpgsql set search_path='' as $$
declare b public.marco_editor_budget%rowtype; today timestamptz:=date_trunc('day',now(),'UTC');
  month_start timestamptz:=date_trunc('month',now(),'UTC'); need int; day_n int; month_n int; day_t bigint; month_t bigint;
  is_botanical boolean := p_op in ('botanical_sheet','botanical_rewrite');
  op text := case p_op when 'botanical_sheet' then 'sheet' when 'botanical_rewrite' then 'rewrite' else p_op end;
  day_limit integer; month_limit integer;
begin
  select * into strict b from public.marco_editor_budget where id for update;
  if p_input_bound not between 1 and 64000 or op not in ('sheet','rewrite') then raise exception 'Bad reservation'; end if;
  day_limit := case when is_botanical then b.botanical_day_calls else b.day_calls end;
  month_limit := case when is_botanical then b.botanical_month_calls else b.month_calls end;
  if is_botanical then
    -- Botanical generation is only ever available inside a named owner window.
    if b.botanical_trial_actor is null or op <> 'sheet' or p_actor is distinct from b.botanical_trial_actor
       or (b.botanical_trial_draft is not null and p_target is distinct from b.botanical_trial_draft)
       or clock_timestamp() >= b.botanical_trial_until
       or not exists (select 1 from public.marco_editor_drafts
                      where id=p_target and product_id is null and created_by=p_actor)
    then return 0; end if;
  end if;
  need:=p_input_bound+b.output_tokens;
  select count(*) filter(where reserved_at>=today and u.botanical=is_botanical),
         count(*) filter(where u.botanical=is_botanical),
         coalesce(sum(reserved_tokens) filter(where reserved_at>=today),0),coalesce(sum(reserved_tokens),0)
    into day_n,month_n,day_t,month_t from public.marco_editor_usage u where reserved_at>=month_start;
  if (select count(*) from public.marco_editor_usage where actor=p_actor and reserved_at>clock_timestamp()-interval '1 minute')>=5
    or day_n>=day_limit or month_n>=month_limit or day_t+need>b.day_tokens or month_t+need>b.month_tokens
    or exists(select 1 from public.marco_editor_usage where request_id=p_key)
    or (op='sheet' and (select count(*) from public.marco_editor_usage where target=p_target and operation='sheet')>=b.product_generations)
    or (op='rewrite' and (select count(*) from public.marco_editor_usage where actor=p_actor and session_id=p_session and operation='rewrite')>=b.session_rewrites)
  then return 0; end if;
  if p_context_hash is not null and not public.reserve_confirmed_ai_request(p_actor,p_key,'description',p_context_hash,'suggest_confirmed_field') then return 0; end if;
  insert into public.marco_editor_usage(request_id,actor,target,session_id,operation,reserved_tokens,max_output,requested_model,botanical)
    values(p_key,p_actor,p_target,p_session,op,need,b.output_tokens,p_model,is_botanical);
  if is_botanical and b.botanical_trial_draft is not null then
    -- Single-draft pilots still close inside the same transaction, before dispatch.
    update public.marco_editor_budget set botanical_day_calls=0, botanical_month_calls=0,
      botanical_trial_until='-infinity' where id;
  end if;
  return b.output_tokens;
end $$;
UPDATE public.marco_editor_budget SET botanical_trial_draft = null,
  botanical_trial_actor = '7c7cf913-b565-4931-9bc9-7f9b82e2be92'::uuid,
  botanical_trial_until = '2026-12-31 23:59:59+00', botanical_day_calls = 2, botanical_month_calls = 6 WHERE id;