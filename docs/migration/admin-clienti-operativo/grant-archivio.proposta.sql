-- Eseguire tramite psql -X -f in sessione privata. Default transazione simulata.
\set ON_ERROR_STOP on
\if :{?owner_id}
\else
\prompt 'UUID titolare verificato: ' owner_id
\prompt 'Email staff confermata titolare: ' owner_email
\prompt 'UUID Marco verificato: ' staff_id
\prompt 'Email staff confermata Marco: ' staff_email
\prompt 'Riferimento opaco del verbale privato: ' approval_ref
\endif
\if :{?apply_change}
\else
\set apply_change off
\endif
begin;
lock table woo_archive.page_admins in share row exclusive mode;
create temp table archive_operators(id uuid primary key, email text unique not null, expected_role text not null) on commit drop;
insert into archive_operators values (:'owner_id',lower(trim(:'owner_email')),'admin'),(:'staff_id',lower(trim(:'staff_email')),'editor');
do $check$
begin
  if (select count(*) from archive_operators o join auth.users u on u.id=o.id and lower(u.email)=o.email
       where u.email_confirmed_at is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until<=now())
       and exists(select from public.user_roles r where r.user_id=u.id and r.role::text=o.expected_role))<>2
     or exists(select from woo_archive.page_admins p where not exists(select from archive_operators o where o.id=p.user_id)) then
    raise exception 'Verifica nominativa o perimetro dei grant divergente';
  end if;
end $check$;
insert into woo_archive.page_admins(user_id,approval_ref)
  select id,:'approval_ref' from archive_operators on conflict (user_id) do nothing;
select count(*) as operatori_nominativi from woo_archive.page_admins;
\if :apply_change
commit;
\else
rollback;
\endif
