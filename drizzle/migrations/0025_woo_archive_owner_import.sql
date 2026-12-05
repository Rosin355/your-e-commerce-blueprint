create or replace function public.woo_archive_transfer(p_operation text,p_payload text,p_reference text,p_customers integer default 5450,p_buyers integer default 857,p_purchases integer default 952)
returns jsonb language plpgsql security definer set search_path='' as $$
declare batch jsonb; fingerprint text:=encode(sha256(convert_to(p_payload,'UTF8')),'hex'); previous_action text; outcome text; identical boolean;
begin
 if p_operation is null or p_operation not in ('import','rollback') or p_reference is null or p_reference !~ '^[A-Za-z0-9_-]{1,64}$' or p_payload is null or octet_length(p_payload)>2097152 then raise exception 'Contratto lotto non valido'; end if;
 if p_customers is null or p_buyers is null or p_purchases is null or p_customers not between 1 and 5450 or p_buyers not between 0 and 857 or p_customers-p_buyers not between 0 and 4593 or p_purchases not between p_buyers and 952 or (p_buyers=0 and p_purchases<>0) or p_purchases-p_buyers>95 or (p_customers=5450 and (p_buyers<>857 or p_purchases<>952)) then raise exception 'Perimetro del lotto non valido'; end if;
 batch:=p_payload::jsonb;
 if jsonb_typeof(batch)<>'array' or jsonb_array_length(batch)<>p_customers then raise exception 'Dimensione lotto inattesa'; end if;
 perform pg_advisory_xact_lock(527112026);
 lock table public.woo_archive_customers in share row exclusive mode;
 lock table public.woo_archive_page_admins,public.woo_archive_marketing_events in share mode;
 create temporary table woo_archive_incoming(like public.woo_archive_customers including constraints including indexes) on commit drop;
 if exists(select from jsonb_array_elements(batch) as items(r) where jsonb_typeof(r)<>'object' or r-array['woo_id','first_name','last_name','email','purchases']<>'{}'::jsonb or jsonb_typeof(r->'woo_id') is distinct from 'number' or jsonb_typeof(r->'first_name') is distinct from 'string' or jsonb_typeof(r->'last_name') is distinct from 'string' or jsonb_typeof(r->'email') is distinct from 'string' or jsonb_typeof(r->'purchases') is distinct from 'number') then raise exception 'Campi del lotto non validi'; end if;
 insert into pg_temp.woo_archive_incoming select * from jsonb_to_recordset(batch) as x(woo_id bigint,first_name text,last_name text,email text,purchases integer);
 if(select count(*) filter(where purchases>0)<>p_buyers or sum(purchases)<>p_purchases from pg_temp.woo_archive_incoming) then raise exception 'Riconciliazione coorte fallita'; end if;
 select action into previous_action from public.woo_archive_audit where action in ('import','erase') order by id desc limit 1;
 select not exists(select * from public.woo_archive_customers except select * from pg_temp.woo_archive_incoming) and not exists(select * from pg_temp.woo_archive_incoming except select * from public.woo_archive_customers) into identical;
 if p_operation='import' and previous_action is null and not exists(select from public.woo_archive_customers) then
 -- Primo lotto: ammessi soltanto i due grant nominativi approvati dal titolare (titolare Admin e Marco Editor).
 if exists(select from public.woo_archive_marketing_events) or (select array_agg(user_id order by user_id) from public.woo_archive_page_admins) is distinct from array['19f12250-ae40-4b75-8c55-7143f7c46891','7c7cf913-b565-4931-9bc9-7f9b82e2be92']::uuid[] then raise exception 'Verificare gli accessi e gli eventi prima del primo lotto'; end if;
 insert into public.woo_archive_customers select * from pg_temp.woo_archive_incoming; outcome:='imported';
 elsif identical and previous_action='import' and exists(select from public.woo_archive_audit where action='import' and purpose=fingerprint and quantity=p_customers) then
 if p_operation='rollback' then
 if exists(select from public.woo_archive_marketing_events) or exists(select from public.woo_archive_page_admins) then raise exception 'Ritiro bloccato da grant o prove marketing'; end if;
 delete from public.woo_archive_customers; outcome:='withdrawn';
 else outcome:='reconciled'; end if;
 else raise exception 'Lotto divergente o ritiro precedente: verifica privata necessaria'; end if;
 if outcome<>'reconciled' then insert into public.woo_archive_audit(actor,action,quantity,purpose) values('custode/'||p_reference,case when outcome='imported' then 'import' else 'erase' end,p_customers,fingerprint); end if;
 return jsonb_build_object('outcome',outcome,'customers',case when outcome='withdrawn' then 0 else p_customers end);
end $$;
revoke all on function public.woo_archive_transfer(text,text,text,integer,integer,integer) from public,anon,authenticated,service_role;
grant execute on function public.woo_archive_transfer(text,text,text,integer,integer,integer) to service_role;

create function public.woo_archive_owner_can_import(p_actor uuid) returns boolean language sql stable security definer set search_path='' as $$
 select p_actor='7c7cf913-b565-4931-9bc9-7f9b82e2be92'::uuid
 and exists(select from public.woo_archive_page_admins where user_id=p_actor)
 and exists(select from public.user_roles where user_id=p_actor and role::text='admin')
$$;
revoke all on function public.woo_archive_owner_can_import(uuid) from public,anon,authenticated,service_role;
grant execute on function public.woo_archive_owner_can_import(uuid) to service_role;

create function public.woo_archive_owner_import(p_actor uuid,p_payload text,p_customers integer,p_buyers integer,p_purchases integer) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if p_actor is null or not public.woo_archive_owner_can_import(p_actor) then raise exception 'Import riservato al titolare'; end if;
 return public.woo_archive_transfer('import',p_payload,'titolare-ui',p_customers,p_buyers,p_purchases);
end $$;
revoke all on function public.woo_archive_owner_import(uuid,text,integer,integer,integer) from public,anon,authenticated,service_role;
grant execute on function public.woo_archive_owner_import(uuid,text,integer,integer,integer) to service_role;
notify pgrst,'reload schema';