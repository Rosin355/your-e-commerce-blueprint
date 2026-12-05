-- Applicare una sola volta dal SQL editor del gestore dopo i gate del verbale.
begin;
do $preflight$
begin
  if to_regnamespace('woo_archive') is not null
     or exists (select from pg_publication where puballtables)
     or exists (select from pg_publication_namespace where pnnspid='public'::regnamespace)
     or exists (select from supabase_migrations.schema_migrations
                where version in ('20261127153041','20261129135925')) then
    raise exception 'Riconciliare migrazioni o pubblicazioni prima del rilascio';
  end if;
end $preflight$;

create table public.woo_archive_customers (
  woo_id bigint primary key check (woo_id between 1 and 9007199254740991),
  first_name text not null,
  last_name text not null,
  email text not null,
  purchases integer not null check (purchases >= 0)
);
-- Grant amministrativo circoscritto alla pagina. Nessuna assegnazione nella migrazione.
create table public.woo_archive_page_admins (
  user_id uuid primary key,
  approval_ref text not null check (length(trim(approval_ref)) > 0),
  granted_at timestamptz not null default now()
);
alter table public.woo_archive_page_admins enable row level security;
create table public.woo_archive_audit (
  id bigint generated always as identity primary key,
  recorded_at timestamptz not null default clock_timestamp(),
  actor text not null,
  action text not null check (action in ('list','detail','export','import','grant','revoke','erase')),
  quantity integer not null check (quantity >= 0),
  woo_id bigint,
  purpose text,
  staff_subject uuid
);
alter table public.woo_archive_customers enable row level security;
alter table public.woo_archive_audit enable row level security;
revoke all on table public.woo_archive_customers, public.woo_archive_audit, public.woo_archive_page_admins from public, anon, authenticated, service_role;
revoke all on sequence public.woo_archive_audit_id_seq from public, anon, authenticated, service_role;

create function public.woo_archive_audit_grant() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op='DELETE' then
    insert into public.woo_archive_audit(actor,action,quantity,staff_subject,purpose) values(session_user,'revoke',1,old.user_id,old.approval_ref);
    return old;
  end if;
  insert into public.woo_archive_audit(actor,action,quantity,staff_subject,purpose) values(session_user,'grant',1,new.user_id,new.approval_ref);
  return new;
end $$;
revoke all on function public.woo_archive_audit_grant() from public, anon, authenticated, service_role;
create trigger archive_grant_log after insert or delete on public.woo_archive_page_admins
  for each row execute function public.woo_archive_audit_grant();


-- p_actor proviene esclusivamente da Auth verificata nella funzione server.
create function public.woo_archive_access(p_actor uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select from public.woo_archive_page_admins where user_id=p_actor)
    and exists(select from public.user_roles where user_id=p_actor and role::text in ('admin','tech_admin','editor'))
$$;
revoke all on function public.woo_archive_access(uuid) from public, anon, authenticated, service_role;
grant execute on function public.woo_archive_access(uuid) to service_role;

-- Il registro nasce vuoto. L’assenza di una prova è rappresentata come unknown.
create table public.woo_archive_marketing_events (
  id bigint generated always as identity primary key,
  woo_id bigint references public.woo_archive_customers on delete set null,
  email_digest bytea not null,
  status text not null check (status in ('consented','opposed','unsubscribed','revoked')),
  source_kind text not null check (source_kind in ('consent_record','customer_request','unsubscribe_record')),
  evidence_ref text not null check (evidence_ref ~ '^[A-Za-z0-9_-]{1,80}$'),
  effective_at timestamptz not null check (isfinite(effective_at) and effective_at <= now()),
  recorded_at timestamptz not null default clock_timestamp(),
  recorded_by text not null default session_user,
  check (status<>'consented' or source_kind='consent_record'),
  check (woo_id is not null or status<>'consented'),
  unique (woo_id, evidence_ref)
);
alter table public.woo_archive_marketing_events enable row level security;
revoke all on public.woo_archive_marketing_events from public,anon,authenticated,service_role;
revoke all on sequence public.woo_archive_marketing_events_id_seq from public,anon,authenticated,service_role;
create index woo_archive_marketing_by_customer on public.woo_archive_marketing_events(woo_id,effective_at desc);
create index woo_archive_marketing_suppressions on public.woo_archive_marketing_events(email_digest,effective_at desc) where status<>'consented';

-- Il custode indica l'indirizzo verificato tramite impronta. Un cambio email invalida il consenso precedente.
create function public.woo_archive_check_marketing_email() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op='UPDATE' and old.woo_id is not null and new.woo_id is null and new.status<>'consented' then return new; end if;
  if not exists(select from public.woo_archive_customers where woo_id=new.woo_id and trim(email)<>''
      and new.email_digest=sha256(convert_to(lower(trim(email)),'UTF8'))) then
    raise exception 'Indirizzo storico ed evidenza non concordanti';
  end if;
  return new;
end $$;
revoke all on function public.woo_archive_check_marketing_email() from public,anon,authenticated,service_role;
create trigger check_marketing_email before insert or update on public.woo_archive_marketing_events
  for each row execute function public.woo_archive_check_marketing_email();

-- Il consenso personale viene eliminato con l'anagrafica. Le opposizioni riguardano
-- anche eventuali altri ID con la stessa email e restano pseudonime fino alla scadenza.
create function public.woo_archive_erase_personal_consents() returns trigger language plpgsql set search_path = '' as $$
begin
  delete from public.woo_archive_marketing_events where woo_id=old.woo_id and status='consented';
  return old;
end $$;
revoke all on function public.woo_archive_erase_personal_consents() from public,anon,authenticated,service_role;
create trigger erase_personal_consents before delete on public.woo_archive_customers
  for each row execute function public.woo_archive_erase_personal_consents();

create view public.woo_archive_customer_marketing with (security_invoker=true) as
select c.*,coalesce(e.status,'unknown') as marketing_status,e.source_kind,e.evidence_ref,e.effective_at
from public.woo_archive_customers c
left join lateral (
  select m.status,m.source_kind,m.evidence_ref,m.effective_at from public.woo_archive_marketing_events m
  where m.email_digest=sha256(convert_to(lower(trim(c.email)),'UTF8'))
    and (m.woo_id=c.woo_id or m.status<>'consented')
  order by m.effective_at desc,(m.status<>'consented') desc,m.id desc limit 1
) e on true;
revoke all on public.woo_archive_customer_marketing from public,anon,authenticated,service_role;


create function public.woo_archive_read(
  p_actor uuid, p_action text, p_query text default '', p_filter text default 'all', p_page integer default 0,
  p_id bigint default null, p_purpose text default null, p_marketing text default 'all')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := p_actor;
  result jsonb;
  audit_id bigint;
  n integer;
  needle text := lower(trim(p_query));
begin
  if actor is null or not coalesce(public.woo_archive_access(actor),false) then
    raise insufficient_privilege using message = 'Accesso Admin richiesto';
  end if;
  -- Require a committed audit event even if gateway transaction overrides are enabled.
  if lower(coalesce(nullif(current_setting('request.headers',true),'')::jsonb->>'prefer',''))
     ~ 'tx[[:space:]]*=[[:space:]]*rollback' then
    raise insufficient_privilege using message = 'Accesso Admin richiesto con audit persistente';
  end if;
  if p_action is null or p_action not in ('list','detail','export')
     or p_query is null or length(p_query)>200 or p_filter is null or p_filter not in ('all','with','without')
     or p_marketing is null or p_marketing not in ('all','eligible')
     or p_page is null or p_page not between 0 and 1000000
     or (p_action='detail' and (p_id is null or p_id<1))
     or (p_action='export' and (p_purpose is null or p_purpose not in ('verifica_archivio','assistenza_cliente','verifica_newsletter'))) or (p_action='export' and p_purpose='verifica_newsletter' and p_marketing<>'eligible') then
    raise invalid_parameter_value using message = 'Parametri archivio non validi';
  end if;

  if p_action='detail' then
    select jsonb_build_object('id',woo_id::text,'first_name',first_name,'last_name',last_name,
                              'email',email,'purchases',purchases,'marketing_status',marketing_status,
                              'evidence_source',source_kind,'evidence_ref',evidence_ref,'evidence_at',effective_at) into result
      from public.woo_archive_customer_marketing where woo_id=p_id;
    n := case when found then 1 else 0 end;
  else
    with filtered as materialized (
      select * from public.woo_archive_customer_marketing
      where (p_marketing='all' or marketing_status='consented')
        and (p_filter='all' or (p_filter='with')=(purchases>0))
        and (needle='' or woo_id::text=needle or strpos(lower(first_name || ' ' || last_name),needle)>0
             or strpos(lower(email),needle)>0)
    ), selection as (
      select * from filtered order by woo_id
      limit case when p_action='list' then 50 else 10001 end
      offset case when p_action='list' then 50*p_page else 0 end
    )
    select jsonb_build_object(
      'total',(select count(*) from filtered),
      'accounts',count(*),'buyers',count(*) filter(where purchases>0),'purchases',coalesce(sum(purchases),0),
      'rows',coalesce((select jsonb_agg(jsonb_build_object('id',woo_id::text,
        'name',trim(first_name || ' ' || last_name),'purchases',purchases,'email',email,'marketing_status',marketing_status)
        order by woo_id) from selection),'[]'::jsonb)
    ) into result from public.woo_archive_customers;
    n := jsonb_array_length(result->'rows');
    if p_action='export' and (result->>'total')::integer > 10000 then
      raise invalid_parameter_value using message = 'Restringere i filtri di esportazione';
    end if;
  end if;

  insert into public.woo_archive_audit(actor,action,quantity,woo_id,purpose)
    values(actor::text,p_action,n,case when p_action='detail' then p_id end,
           case when p_action='export' then p_purpose end) returning id into audit_id;
  perform set_config('response.headers','[{"Cache-Control":"private, no-store"}]',true);
  return jsonb_build_object('data',result,'audit_id',audit_id::text);
end $$;

revoke all on function public.woo_archive_read(uuid,text,text,text,integer,bigint,text,text) from public,anon,authenticated,service_role;
grant execute on function public.woo_archive_read(uuid,text,text,text,integer,bigint,text,text) to service_role;

-- Una seconda richiesta PostgREST legge il journal prima che la funzione Edge restituisca dati.
create function public.woo_archive_audit_committed(p_actor uuid,p_id bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.woo_archive_access(p_actor) and exists (
    select from public.woo_archive_audit where id=p_id and actor=p_actor::text and action in ('list','detail','export'))
$$;
revoke all on function public.woo_archive_audit_committed(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.woo_archive_audit_committed(uuid,bigint) to service_role;

-- Il backend consegna solo un lotto il cui digest è autorizzato dal custode.
create function public.woo_archive_transfer(p_operation text, p_payload text, p_reference text,
  p_customers integer default 5450, p_buyers integer default 857, p_purchases integer default 952)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  batch jsonb;
  fingerprint text := encode(sha256(convert_to(p_payload,'UTF8')),'hex');
  previous_action text;
  outcome text;
  identical boolean;
begin
  if p_operation is null or p_operation not in ('import','rollback') or
     p_reference is null or p_reference !~ '^[A-Za-z0-9_-]{1,64}$' or
     p_payload is null or octet_length(p_payload)>2097152 then
    raise exception 'Contratto lotto non valido';
  end if;
  if p_customers is null or p_buyers is null or p_purchases is null
     or p_customers not between 1 and 5450 or p_buyers not between 0 and 857
     or p_customers-p_buyers not between 0 and 4593 or p_purchases not between p_buyers and 952
     or (p_buyers=0 and p_purchases<>0) or p_purchases-p_buyers>95
     or (p_customers=5450 and (p_buyers<>857 or p_purchases<>952)) then
    raise exception 'Perimetro del lotto non valido';
  end if;
  batch := p_payload::jsonb;
  if jsonb_typeof(batch)<>'array' or jsonb_array_length(batch)<>p_customers then
    raise exception 'Dimensione lotto inattesa';
  end if;
  perform pg_advisory_xact_lock(527112026);
  lock table public.woo_archive_customers in share row exclusive mode;
  lock table public.woo_archive_page_admins, public.woo_archive_marketing_events in share mode;
  create temporary table woo_archive_incoming
    (like public.woo_archive_customers including constraints including indexes) on commit drop;
  if exists(select from jsonb_array_elements(batch) as items(r)
      where jsonb_typeof(r)<>'object' or r - array['woo_id','first_name','last_name','email','purchases'] <> '{}'::jsonb
        or jsonb_typeof(r->'woo_id') is distinct from 'number'
        or jsonb_typeof(r->'first_name') is distinct from 'string'
        or jsonb_typeof(r->'last_name') is distinct from 'string'
        or jsonb_typeof(r->'email') is distinct from 'string'
        or jsonb_typeof(r->'purchases') is distinct from 'number') then
    raise exception 'Campi del lotto non validi';
  end if;
  insert into pg_temp.woo_archive_incoming
    select * from jsonb_to_recordset(batch) as x(woo_id bigint,first_name text,last_name text,email text,purchases integer);
  if (select count(*) filter (where purchases>0)<>p_buyers or sum(purchases)<>p_purchases from pg_temp.woo_archive_incoming) then
    raise exception 'Riconciliazione coorte fallita';
  end if;
  select action into previous_action from public.woo_archive_audit
    where action in ('import','erase') order by id desc limit 1;
  select not exists(select * from public.woo_archive_customers except select * from pg_temp.woo_archive_incoming)
     and not exists(select * from pg_temp.woo_archive_incoming except select * from public.woo_archive_customers)
    into identical;
  if p_operation='import' and previous_action is null and not exists(select from public.woo_archive_customers) then
    if exists(select from public.woo_archive_page_admins) or exists(select from public.woo_archive_marketing_events) then
      raise exception 'Verificare gli accessi e gli eventi prima del primo lotto';
    end if;
    insert into public.woo_archive_customers select * from pg_temp.woo_archive_incoming;
    outcome := 'imported';
  elsif identical and previous_action='import' and exists (
      select from public.woo_archive_audit where action='import' and purpose=fingerprint and quantity=p_customers
  ) then
    if p_operation='rollback' then
      if exists(select from public.woo_archive_marketing_events) or exists(select from public.woo_archive_page_admins) then
        raise exception 'Ritiro bloccato da grant o prove marketing';
      end if;
      delete from public.woo_archive_customers;
      outcome := 'withdrawn';
    else
      outcome := 'reconciled';
    end if;
  else
    raise exception 'Lotto divergente o ritiro precedente: verifica privata necessaria';
  end if;
  if outcome <> 'reconciled' then
    insert into public.woo_archive_audit(actor,action,quantity,purpose)
    values ('custode/'||p_reference,case when outcome='imported' then 'import' else 'erase' end,p_customers,fingerprint);
  end if;
  return jsonb_build_object('outcome',outcome,'customers',case when outcome='withdrawn' then 0 else p_customers end);
end $$;
revoke all on function public.woo_archive_transfer(text,text,text,integer,integer,integer) from public,anon,authenticated,service_role;
grant execute on function public.woo_archive_transfer(text,text,text,integer,integer,integer) to service_role;
-- Probe a volume reale o verifica della transazione da una seconda connessione REST.
create function public.woo_archive_transfer_status(p_operation text,p_value text,p_bytes integer,
  p_customers integer default 5450, p_buyers integer default 857, p_purchases integer default 952)
returns boolean language sql stable security definer set search_path = '' as $$
  select case
    when p_operation='probe' then p_bytes between 22 and 2097152
      and octet_length(p_value)=p_bytes and rtrim(p_value)='"woo-archive-probe-v1"'
    when p_operation in ('import','rollback') then
      (select case when p_operation='import' then action='import' else action='erase' end
         and purpose=p_value and quantity=p_customers from public.woo_archive_audit
       where action in ('import','erase') order by id desc limit 1) is true
      and (select case when p_operation='import' then count(*)=p_customers and sum(purchases)=p_purchases
                  and count(*) filter(where purchases>0)=p_buyers else count(*)=0 end from public.woo_archive_customers)
    else false end
$$;
revoke all on function public.woo_archive_transfer_status(text,text,integer,integer,integer,integer) from public,anon,authenticated,service_role;
grant execute on function public.woo_archive_transfer_status(text,text,integer,integer,integer,integer) to service_role;
notify pgrst, 'reload schema';
commit;
