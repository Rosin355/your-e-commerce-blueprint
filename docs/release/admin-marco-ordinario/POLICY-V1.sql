-- Candidate only. Install atomically; the existing pilot stays selected.
begin;
alter table public.marco_editor_budget
 add column ai_policy_version int not null default 0 check(ai_policy_version in (0,1)),
 add column ai_suspended boolean not null default false,
 add column ai_editor_id uuid references auth.users(id),
 add column rate_model text, add column input_eur_million numeric(14,6) check(input_eur_million >= 0),
 add column output_eur_million numeric(14,6) check(output_eur_million >= 0),
 add check(ai_policy_version=0 or (ai_editor_id is not null and ai_editor_id <> '7c7cf913-b565-4931-9bc9-7f9b82e2be92')),
 add check(num_nonnulls(rate_model,input_eur_million,output_eur_million) in (0,3));
alter table public.marco_editor_usage add column policy_version int not null default 0 check(policy_version in (0,1)),
 add column input_eur_million numeric(14,6), add column output_eur_million numeric(14,6),
 drop constraint marco_editor_pilot_owner_only,
 add constraint marco_editor_actor_policy check(policy_version=1 or actor='7c7cf913-b565-4931-9bc9-7f9b82e2be92') not valid;
create or replace function public.marco_editor_reserve(p_key uuid,p_actor uuid,p_target uuid,p_session uuid,p_op text,p_input_bound int,p_model text,p_context_hash text default null)
returns integer language plpgsql set search_path='' as $$
declare b public.marco_editor_budget%rowtype; today timestamptz:=date_trunc('day',now(),'UTC');
  month_start timestamptz:=date_trunc('month',now(),'UTC'); need int; day_n int; month_n int; day_t bigint; month_t bigint;
  is_botanical boolean := p_op in ('botanical_sheet','botanical_rewrite');
  op text := case p_op when 'botanical_sheet' then 'sheet' when 'botanical_rewrite' then 'rewrite' else p_op end;
  ordinary boolean;
  day_limit integer; month_limit integer;
begin
  select * into strict b from public.marco_editor_budget where id for update;
  -- The old confirmed-field endpoint was counted as a sheet by the pilot.
  if p_op='catalog_field' then op:=case when b.ai_policy_version=1 then 'rewrite' else 'sheet' end; end if;
  if p_input_bound not between 1 and 64000 or op not in ('sheet','rewrite') then raise exception 'Bad reservation'; end if;
  if b.ai_suspended then return 0; end if;
  ordinary := b.ai_policy_version = 1;
  if ordinary then
    if p_actor is null or (p_actor <> '7c7cf913-b565-4931-9bc9-7f9b82e2be92' and p_actor is distinct from b.ai_editor_id)
       or (p_actor=b.ai_editor_id and exists(select from public.user_roles where user_id=p_actor and role::text in ('admin','tech_admin')))
       or not exists(select 1 from public.admin_catalog_capabilities c join public.user_roles r on r.user_id=c.user_id
         where c.user_id=p_actor and c.enabled and r.role::text='editor' and array['ai','edit']::text[] <@ c.capabilities)
       or exists(select 1 from public.marco_editor_usage where actor=p_actor and outcome in ('reserved','dispatched')
                 and reserved_at > clock_timestamp()-interval '2 minutes')
    then return 0; end if;
  elsif p_actor is distinct from '7c7cf913-b565-4931-9bc9-7f9b82e2be92'::uuid then return 0;
  end if;
  day_limit := case when is_botanical then b.botanical_day_calls else b.day_calls end;
  month_limit := case when is_botanical then b.botanical_month_calls else b.month_calls end;
  if not ordinary and is_botanical then
    -- Botanical generation is only ever available inside a named owner window.
    if b.botanical_trial_actor is null or op <> 'sheet' or p_actor is distinct from b.botanical_trial_actor
       or (b.botanical_trial_draft is not null and p_target is distinct from b.botanical_trial_draft)
       or clock_timestamp() >= b.botanical_trial_until
       or not exists (select 1 from public.marco_editor_drafts
                      where id=p_target and product_id is null and created_by=p_actor)
    then return 0; end if;
  end if;
  need:=p_input_bound+b.output_tokens;
  if not ordinary then
    select count(*) filter(where reserved_at>=today and u.botanical=is_botanical),
         count(*) filter(where u.botanical=is_botanical),
         coalesce(sum(reserved_tokens) filter(where reserved_at>=today),0),coalesce(sum(reserved_tokens),0)
    into day_n,month_n,day_t,month_t from public.marco_editor_usage u where reserved_at>=month_start;
  end if;
  if (select count(*) from public.marco_editor_usage where actor=p_actor and reserved_at>clock_timestamp()-interval '1 minute')>=5
    or (not ordinary and (day_n>=day_limit or month_n>=month_limit or day_t+need>b.day_tokens or month_t+need>b.month_tokens))
    or exists(select 1 from public.marco_editor_usage where request_id=p_key)
    or (not ordinary and op='sheet' and (select count(*) from public.marco_editor_usage where target=p_target and operation='sheet')>=b.product_generations)
    or (not ordinary and op='rewrite' and (select count(*) from public.marco_editor_usage where actor=p_actor and session_id=p_session and operation='rewrite')>=b.session_rewrites)
  then return 0; end if;
  if p_context_hash is not null and not public.reserve_confirmed_ai_request(p_actor,p_key,'description',p_context_hash,'suggest_confirmed_field') then return 0; end if;
  insert into public.marco_editor_usage(request_id,actor,target,session_id,operation,reserved_tokens,max_output,requested_model,botanical,policy_version,input_eur_million,output_eur_million)
    values(p_key,p_actor,p_target,p_session,op,need,b.output_tokens,p_model,is_botanical,b.ai_policy_version,
      case when b.rate_model=p_model then b.input_eur_million end,
      case when b.rate_model=p_model then b.output_eur_million end);
  if not ordinary and is_botanical and b.botanical_trial_draft is not null then
    -- Single-draft pilots still close inside the same transaction, before dispatch.
    update public.marco_editor_budget set botanical_day_calls=0, botanical_month_calls=0,
      botanical_trial_until='-infinity' where id;
  end if;
  return b.output_tokens;
end $$;
create function public.marco_ai_cost_report(p_day date,p_cutoff timestamptz,p_offset int)
returns jsonb language sql stable security invoker set search_path='' as $$
with policy as (select ai_editor_id, ai_suspended, ai_policy_version from public.marco_editor_budget where id),
items as materialized (
  select u.request_id, u.reserved_at, u.operation, u.botanical, u.input_tokens,u.output_tokens,u.sent,
    coalesce(u.reported_model,u.requested_model) as model,
    case when u.actor='7c7cf913-b565-4931-9bc9-7f9b82e2be92' then 'Titolare'
         when u.actor=p.ai_editor_id then 'Marco' else u.actor::text end as operator,
    case when u.sent and (u.reported_model is null or u.reported_model=u.requested_model)
      then (u.input_tokens*u.input_eur_million + u.output_tokens*u.output_eur_million)/1000000 end as estimate_eur
  from public.marco_editor_usage u cross join policy p
  where reserved_at >= date_trunc('month',p_day::timestamp) at time zone 'UTC'
    and reserved_at < (date_trunc('month',p_day::timestamp)+interval '1 month') at time zone 'UTC'
    and reserved_at <= p_cutoff
), totals as (
  select count(*) as reservations,count(*) filter(where sent) as calls,
    count(*) filter(where sent and estimate_eur is null) as unknown,
    coalesce(sum(estimate_eur),0) as known_eur
  from items
), daily as (
  select count(*) filter(where sent) as calls,count(*) filter(where sent and estimate_eur is null) as unknown,
    coalesce(sum(estimate_eur),0) as known_eur
  from items where (reserved_at at time zone 'UTC')::date=p_day
), page as (select * from items order by reserved_at desc,request_id limit 100 offset greatest(0,p_offset))
select jsonb_build_object('month',to_jsonb(totals),'day',to_jsonb(daily),'suspended',ai_suspended,'version',ai_policy_version,
 'rows',coalesce((select jsonb_agg(to_jsonb(page) order by reserved_at desc, request_id) from page),'[]'::jsonb))
from totals,daily,policy;
$$;
revoke all on function public.marco_ai_cost_report(date,timestamptz,int) from public,anon,authenticated;
grant execute on function public.marco_ai_cost_report(date,timestamptz,int) to service_role;
commit;
