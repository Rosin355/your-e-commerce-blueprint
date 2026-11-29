-- Solo quantità e booleani. Eseguire dopo import/grant e di nuovo dopo la UAT.
begin read only;
select count(*) as clienti, count(*) filter(where purchases>0) as acquirenti,
       count(*) filter(where purchases=0) as senza_acquisti, sum(purchases) as acquisti
from public.woo_archive_customers;
select marketing_status,count(*) from public.woo_archive_customer_marketing group by marketing_status;
select count(*) as grant_nominativi from public.woo_archive_page_admins;
select action,count(*) as eventi,count(distinct actor) as operatori,sum(quantity) as quantita
from public.woo_archive_audit group by action order by action;
select bool_and(relrowsecurity) as rls_tabelle from pg_class
where relnamespace='public'::regnamespace and starts_with(relname,'woo_archive_') and relkind='r';
select not exists (
  select from pg_class c cross join (values('anon'),('authenticated'),('service_role')) roles(role_name)
  where c.relnamespace='public'::regnamespace and starts_with(c.relname,'woo_archive_') and c.relkind in ('r','v')
    and has_table_privilege(roles.role_name,c.oid,'SELECT,INSERT,UPDATE,DELETE')
) as tabelle_private;
select not exists (
  select from pg_proc p cross join (values('anon'),('authenticated')) roles(role_name)
  where p.pronamespace='public'::regnamespace and starts_with(p.proname,'woo_archive_')
    and has_function_privilege(roles.role_name,p.oid,'EXECUTE')
) as rpc_negate_ai_client;
commit;
