-- Default closed. Historical usage stays in the legacy pool; no fabricated attribution.
alter table public.marco_editor_usage add column botanical boolean not null default false;
--> statement-breakpoint
alter table public.marco_editor_budget
  add column botanical_day_calls integer not null default 0 check (botanical_day_calls between 0 and 1000),
  add column botanical_month_calls integer not null default 0 check (botanical_month_calls between 0 and 10000),
  add column botanical_trial_actor uuid,
  add column botanical_trial_draft uuid,
  add column botanical_trial_until timestamptz,
  add constraint marco_botanical_trial_complete check (
    num_nonnulls(botanical_trial_actor, botanical_trial_draft, botanical_trial_until) = 0 or
    (num_nonnulls(botanical_trial_actor, botanical_trial_draft, botanical_trial_until) = 3 and
     botanical_day_calls <= 1 and botanical_month_calls <= 1));
--> statement-breakpoint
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
  if is_botanical and b.botanical_trial_actor is not null then
    if op <> 'sheet' or p_actor is distinct from b.botanical_trial_actor
       or p_target is distinct from b.botanical_trial_draft or clock_timestamp() >= b.botanical_trial_until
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
  if is_botanical and b.botanical_trial_actor is not null then
    -- Close inside the same transaction, before dispatch. Never refund a lost response.
    update public.marco_editor_budget set botanical_day_calls=0, botanical_month_calls=0,
      botanical_trial_until='-infinity' where id;
  end if;
  return b.output_tokens;
end $$;
--> statement-breakpoint
create or replace function public.marco_editor_summary() returns jsonb language sql stable set search_path='' as $$
  with periods as (select b.*,date_trunc('day',now(),'UTC') as today,date_trunc('month',now(),'UTC') as start_month from public.marco_editor_budget b),
  usage as (select count(*) as reservations,count(*) filter(where sent) as calls,
    count(*) filter(where reserved_at>=p.today) as today_calls,
    coalesce(sum(reserved_tokens),0) as month_reserved,coalesce(sum(reserved_tokens) filter(where reserved_at>=p.today),0) as day_reserved,
    sum(input_tokens) as input_tokens,sum(u.output_tokens) as output_tokens,sum(reasoning_tokens) as reasoning_tokens,
    sum(total_tokens) as total_tokens,count(*) filter(where sent and total_tokens is null) as unknown_calls
    from public.marco_editor_usage u cross join periods p where reserved_at>=p.start_month)
  select jsonb_build_object('limits',jsonb_build_object('day_calls',b.day_calls,'month_calls',b.month_calls,'day_tokens',b.day_tokens,
    'month_tokens',b.month_tokens,'product_generations',b.product_generations,'session_rewrites',b.session_rewrites,'output_tokens',b.output_tokens),'usage',to_jsonb(u),'completed',
    (select count(*) from public.marco_editor_drafts where state in ('reviewed','ready')),
    'remainingDayTokens',greatest(0,b.day_tokens-u.day_reserved),'remainingMonthTokens',greatest(0,b.month_tokens-u.month_reserved),
    'estimatedCost',null,'lovableCredits',null) from public.marco_editor_budget b cross join usage u
$$;
