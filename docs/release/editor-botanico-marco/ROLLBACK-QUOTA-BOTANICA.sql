-- Manual rollback only after closing the release window. Keep reservations and versions.
begin;
update public.marco_editor_budget set day_calls=0, month_calls=0,
  botanical_day_calls=0, botanical_month_calls=0,
  botanical_trial_actor=null, botanical_trial_draft=null, botanical_trial_until=null where id;
-- Original signature/body and ACL; dormant columns retain the audit history.
create or replace function public.marco_editor_reserve(p_key uuid,p_actor uuid,p_target uuid,p_session uuid,p_op text,p_input_bound int,p_model text,p_context_hash text default null)
returns integer language plpgsql set search_path='' as $$
declare b public.marco_editor_budget%rowtype; today timestamptz:=date_trunc('day',now(),'UTC');
  month_start timestamptz:=date_trunc('month',now(),'UTC'); need int; day_n int; month_n int; day_t bigint; month_t bigint;
begin
  select * into strict b from public.marco_editor_budget where id for update;
  if p_input_bound not between 1 and 64000 or p_op not in ('sheet','rewrite') then raise exception 'Bad reservation'; end if;
  need:=p_input_bound+b.output_tokens;
  select count(*) filter(where reserved_at>=today),count(*),
         coalesce(sum(reserved_tokens) filter(where reserved_at>=today),0),coalesce(sum(reserved_tokens),0)
    into day_n,month_n,day_t,month_t from public.marco_editor_usage where reserved_at>=month_start;
  if (select count(*) from public.marco_editor_usage where actor=p_actor and reserved_at>clock_timestamp()-interval '1 minute')>=5
    or day_n>=b.day_calls or month_n>=b.month_calls or day_t+need>b.day_tokens or month_t+need>b.month_tokens
    or exists(select 1 from public.marco_editor_usage where request_id=p_key)
    or (p_op='sheet' and (select count(*) from public.marco_editor_usage where target=p_target and operation='sheet')>=b.product_generations)
    or (p_op='rewrite' and (select count(*) from public.marco_editor_usage where actor=p_actor and session_id=p_session and operation='rewrite')>=b.session_rewrites)
  then return 0; end if;
  if p_context_hash is not null and not public.reserve_confirmed_ai_request(p_actor,p_key,'description',p_context_hash,'suggest_confirmed_field') then return 0; end if;
  insert into public.marco_editor_usage(request_id,actor,target,session_id,operation,reserved_tokens,max_output,requested_model)
    values(p_key,p_actor,p_target,p_session,p_op,need,b.output_tokens,p_model);
  return b.output_tokens;
end $$;
commit;
