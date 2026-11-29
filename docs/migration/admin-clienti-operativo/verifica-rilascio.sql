-- Solo quantità e booleani. Eseguire dopo import/grant e di nuovo dopo la UAT.
\set ON_ERROR_STOP on
begin read only;
select count(*) as clienti, count(*) filter(where purchases>0) as acquirenti,
       count(*) filter(where purchases=0) as senza_acquisti, sum(purchases) as acquisti
from woo_archive.customers;
select marketing_status,count(*) from woo_archive.customer_marketing group by marketing_status;
select count(*) as grant_nominativi from woo_archive.page_admins;
select action,count(*) as eventi,count(distinct actor) as operatori,sum(quantity) as quantita
from woo_archive.audit group by action order by action;
select bool_and(relrowsecurity) as rls_tabelle from pg_class
where relnamespace='woo_archive'::regnamespace and relkind='r';
select not exists (
  select from pg_class c cross join (values('anon'),('authenticated'),('service_role')) roles(role_name)
  where c.relnamespace='woo_archive'::regnamespace and c.relkind in ('r','v')
    and has_table_privilege(roles.role_name,c.oid,'SELECT,INSERT,UPDATE,DELETE')
) as tabelle_private;
select not has_function_privilege('anon','public.woo_archive_read(text,text,text,integer,bigint,text,text)','EXECUTE') as rpc_negata_anon;
commit;
