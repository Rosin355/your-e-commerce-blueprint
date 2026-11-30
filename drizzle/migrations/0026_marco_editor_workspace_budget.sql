-- A workspace keeps editorial notes separate from product values eligible for sync.
create table public.marco_editor_drafts (
  id uuid primary key,
  product_id uuid unique references public.products(id),
  created_by uuid not null,
  original_description text not null,
  revision integer not null check (revision > 0),
  document jsonb not null,
  state text not null check (state in ('incomplete','ai','review','reviewed','ready')),
  updated_at timestamptz not null default now(),
  updated_by uuid not null
);
--> statement-breakpoint
create table public.marco_editor_versions (
  draft_id uuid not null references public.marco_editor_drafts(id),
  revision integer not null,
  document jsonb not null,
  state text not null,
  actor uuid not null,
  saved_at timestamptz not null default now(),
  primary key (draft_id,revision)
);
--> statement-breakpoint
-- One lockable policy row per project. All ceilings are in calls or reserved tokens.
create table public.marco_editor_budget (
  id boolean primary key check (id),
  day_calls integer not null check (day_calls between 0 and 1000),
  month_calls integer not null check (month_calls between 0 and 10000),
  day_tokens integer not null check (day_tokens between 0 and 50000000),
  month_tokens integer not null check (month_tokens between 0 and 500000000),
  product_generations integer not null check (product_generations between 0 and 30),
  session_rewrites integer not null check (session_rewrites between 0 and 30),
  output_tokens integer not null check (output_tokens between 256 and 2000)
);
--> statement-breakpoint
insert into public.marco_editor_budget values (true,0,0,100000,1000000,2,3,2000);
--> statement-breakpoint
create table public.marco_editor_usage (
  request_id uuid primary key, actor uuid not null, target uuid not null, session_id uuid not null,
  operation text not null check (operation in ('sheet','rewrite')), reserved_at timestamptz not null default now(),
  reserved_tokens integer not null, max_output integer not null, sent boolean not null default false,
  requested_model text not null, reported_model text, input_tokens integer, output_tokens integer,
  reasoning_tokens integer, total_tokens integer, outcome text not null default 'reserved'
);
--> statement-breakpoint
create index marco_usage_time on public.marco_editor_usage(reserved_at);
--> statement-breakpoint
create index marco_usage_target on public.marco_editor_usage(target,operation);
--> statement-breakpoint
create index marco_usage_session on public.marco_editor_usage(actor,session_id,operation);
--> statement-breakpoint
create function public.marco_editor_save(p_id uuid,p_product uuid,p_actor uuid,p_version int,
  p_doc jsonb,p_state text,p_original text) returns integer language plpgsql set search_path='' as $$
declare d public.marco_editor_drafts%rowtype;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
  select * into d from public.marco_editor_drafts where id=p_id;
  if found then
    if d.product_id is distinct from p_product or (d.product_id is null and d.created_by <> p_actor) then
      raise exception 'Scope mismatch' using errcode='42501';
    end if;
    if d.revision <> p_version then
      -- Even a lost response cannot duplicate a revision or undo a later change.
      if d.revision=p_version+1 and d.updated_by=p_actor and d.document=p_doc and d.state=p_state then return d.revision; end if;
      raise exception 'Stale revision' using errcode='40001';
    end if;
    update public.marco_editor_drafts set revision=p_version+1,document=p_doc,state=p_state,updated_by=p_actor,updated_at=now() where id=p_id;
  else
    if p_version<>0 then raise exception 'Stale revision' using errcode='40001'; end if;
    if (p_product is not null and p_id<>p_product) or (p_product is null and exists(select 1 from public.products where id=p_id)) then
      raise exception 'Scope mismatch' using errcode='42501';
    end if;
    insert into public.marco_editor_drafts values (p_id,p_product,p_actor,p_original,1,p_doc,p_state,now(),p_actor);
  end if;
  insert into public.marco_editor_versions(draft_id,revision,document,state,actor) values (p_id,p_version+1,p_doc,p_state,p_actor);
  return p_version+1;
end $$;
--> statement-breakpoint
create function public.marco_editor_reserve(p_key uuid,p_actor uuid,p_target uuid,p_session uuid,p_op text,p_input_bound int,p_model text,p_context_hash text default null)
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
--> statement-breakpoint
create function public.marco_editor_summary() returns jsonb language sql stable set search_path='' as $$
  with periods as (select b.*,date_trunc('day',now(),'UTC') as today,date_trunc('month',now(),'UTC') as start_month from public.marco_editor_budget b),
  usage as (select count(*) as reservations,count(*) filter(where sent) as calls,
    count(*) filter(where reserved_at>=p.today) as today_calls,
    coalesce(sum(reserved_tokens),0) as month_reserved,coalesce(sum(reserved_tokens) filter(where reserved_at>=p.today),0) as day_reserved,
    sum(input_tokens) as input_tokens,sum(u.output_tokens) as output_tokens,sum(reasoning_tokens) as reasoning_tokens,
    sum(total_tokens) as total_tokens,count(*) filter(where sent and total_tokens is null) as unknown_calls
    from public.marco_editor_usage u cross join periods p where reserved_at>=p.start_month)
  select jsonb_build_object('limits',to_jsonb(b)-'id','usage',to_jsonb(u),'completed',
    (select count(*) from public.marco_editor_drafts where state in ('reviewed','ready')),
    'remainingDayTokens',greatest(0,b.day_tokens-u.day_reserved),'remainingMonthTokens',greatest(0,b.month_tokens-u.month_reserved),
    'estimatedCost',null,'lovableCredits',null) from public.marco_editor_budget b cross join usage u
$$;
--> statement-breakpoint
alter table public.marco_editor_drafts enable row level security;
--> statement-breakpoint
alter table public.marco_editor_versions enable row level security;
--> statement-breakpoint
alter table public.marco_editor_budget enable row level security;
--> statement-breakpoint
alter table public.marco_editor_usage enable row level security;
--> statement-breakpoint
revoke all on public.marco_editor_drafts,public.marco_editor_versions,public.marco_editor_budget,public.marco_editor_usage from public,anon,authenticated,service_role;
--> statement-breakpoint
grant select,insert,update on public.marco_editor_drafts,public.marco_editor_budget,public.marco_editor_usage to service_role;
--> statement-breakpoint
grant select,insert on public.marco_editor_versions to service_role;
--> statement-breakpoint
revoke all on function public.marco_editor_save(uuid,uuid,uuid,int,jsonb,text,text), public.marco_editor_reserve(uuid,uuid,uuid,uuid,text,int,text,text), public.marco_editor_summary() from public,anon,authenticated,service_role;
--> statement-breakpoint
grant execute on function public.marco_editor_save(uuid,uuid,uuid,int,jsonb,text,text), public.marco_editor_reserve(uuid,uuid,uuid,uuid,text,int,text,text), public.marco_editor_summary() to service_role;
