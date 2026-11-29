begin;

-- Solo gli operatori nominativamente abilitati possono consultare anagrafiche.
create or replace function woo_archive.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select not coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
    and exists (
      select from auth.users u join auth.sessions s on s.user_id=u.id
       where u.id=auth.uid() and s.id::text=auth.jwt()->>'session_id'
         and u.email_confirmed_at is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until<=now())
         and (s.not_after is null or s.not_after>now())
    )
    and exists (select from woo_archive.page_admins where user_id=auth.uid())
    and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'tech_admin')
         or public.has_role(auth.uid(),'editor'))
$$;

-- Il registro nasce vuoto. L’assenza di una prova è rappresentata come unknown.
create table woo_archive.marketing_events (
  id bigint generated always as identity primary key,
  woo_id bigint references woo_archive.customers on delete set null,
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
alter table woo_archive.marketing_events enable row level security;
revoke all on woo_archive.marketing_events from public,anon,authenticated,service_role;
revoke all on sequence woo_archive.marketing_events_id_seq from public,anon,authenticated,service_role;
create index marketing_by_customer on woo_archive.marketing_events(woo_id,effective_at desc);
create index marketing_suppressions on woo_archive.marketing_events(email_digest,effective_at desc) where status<>'consented';

-- Il custode indica l'indirizzo verificato tramite impronta. Un cambio email invalida il consenso precedente.
create function woo_archive.check_marketing_email() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op='UPDATE' and old.woo_id is not null and new.woo_id is null and new.status<>'consented' then return new; end if;
  if not exists(select from woo_archive.customers where woo_id=new.woo_id and trim(email)<>''
      and new.email_digest=sha256(convert_to(lower(trim(email)),'UTF8'))) then
    raise exception 'Indirizzo storico ed evidenza non concordanti';
  end if;
  return new;
end $$;
revoke all on function woo_archive.check_marketing_email() from public,anon,authenticated,service_role;
create trigger check_marketing_email before insert or update on woo_archive.marketing_events
  for each row execute function woo_archive.check_marketing_email();

-- Il consenso personale viene eliminato con l'anagrafica. Le opposizioni riguardano
-- anche eventuali altri ID con la stessa email e restano pseudonime fino alla scadenza.
create function woo_archive.erase_personal_consents() returns trigger language plpgsql set search_path = '' as $$
begin
  delete from woo_archive.marketing_events where woo_id=old.woo_id and status='consented';
  return old;
end $$;
revoke all on function woo_archive.erase_personal_consents() from public,anon,authenticated,service_role;
create trigger erase_personal_consents before delete on woo_archive.customers
  for each row execute function woo_archive.erase_personal_consents();

create view woo_archive.customer_marketing with (security_invoker=true) as
select c.*,coalesce(e.status,'unknown') as marketing_status,e.source_kind,e.evidence_ref,e.effective_at
from woo_archive.customers c
left join lateral (
  select m.status,m.source_kind,m.evidence_ref,m.effective_at from woo_archive.marketing_events m
  where m.email_digest=sha256(convert_to(lower(trim(c.email)),'UTF8'))
    and (m.woo_id=c.woo_id or m.status<>'consented')
  order by m.effective_at desc,(m.status<>'consented') desc,m.id desc limit 1
) e on true;
revoke all on woo_archive.customer_marketing from public,anon,authenticated,service_role;

-- Mantiene compatibili anche i chiamanti che usano i sei parametri originari.
drop function public.woo_archive_read(text,text,text,integer,bigint,text);
drop function woo_archive.consult(text,text,text,integer,bigint,text);
create function woo_archive.consult(p_action text, p_query text, p_filter text, p_page integer,
                                    p_id bigint, p_purpose text, p_marketing text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  result jsonb;
  n integer;
  needle text := lower(trim(p_query));
begin
  if actor is null or not coalesce(woo_archive.is_admin(),false) then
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
      from woo_archive.customer_marketing where woo_id=p_id;
    n := case when found then 1 else 0 end;
  else
    with filtered as materialized (
      select * from woo_archive.customer_marketing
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
    ) into result from woo_archive.customers;
    n := jsonb_array_length(result->'rows');
    if p_action='export' and (result->>'total')::integer > 10000 then
      raise invalid_parameter_value using message = 'Restringere i filtri di esportazione';
    end if;
  end if;

  insert into woo_archive.audit(actor,action,quantity,woo_id,purpose)
    values(actor::text,p_action,n,case when p_action='detail' then p_id end,
           case when p_action='export' then p_purpose end);
  perform set_config('response.headers','[{"Cache-Control":"private, no-store"}]',true);
  return result;
end $$;
revoke all on function woo_archive.consult(text,text,text,integer,bigint,text,text) from public, anon, authenticated, service_role;
grant usage on schema woo_archive to authenticated;
grant execute on function woo_archive.consult(text,text,text,integer,bigint,text,text) to authenticated;

create function public.woo_archive_read(p_action text, p_query text default '', p_filter text default 'all',
  p_page integer default 0, p_id bigint default null, p_purpose text default null, p_marketing text default 'all')
returns jsonb language sql volatile security invoker set search_path = '' as $$
  select woo_archive.consult(p_action,p_query,p_filter,p_page,p_id,p_purpose,p_marketing)
$$;
revoke all on function public.woo_archive_read(text,text,text,integer,bigint,text,text) from public, anon, authenticated, service_role;
grant execute on function public.woo_archive_read(text,text,text,integer,bigint,text,text) to authenticated;
commit;
