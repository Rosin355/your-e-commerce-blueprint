-- Parametri psql dal registro di identità verificato dal titolare.
\set ON_ERROR_STOP on
begin;
create temporary table marco_activation_identity on commit drop as
select :'marco_uuid'::uuid as id,lower(:'marco_email') as email;
do $$
begin
  update public.marco_editor_budget b set ai_policy_version=1, ai_editor_id=u.id
  from auth.users u join marco_activation_identity i on i.id=u.id and i.email=lower(u.email)
  join public.admin_catalog_capabilities c on c.user_id=u.id
  where b.id and not b.ai_suspended and u.email_confirmed_at is not null
    and u.id <> '7c7cf913-b565-4931-9bc9-7f9b82e2be92'
    and exists(select from public.user_roles r where r.user_id=u.id and r.role::text='editor')
    and not exists(select from public.user_roles r where r.user_id=u.id and r.role::text in ('admin','tech_admin'))
    and c.enabled and array['ai','edit']::text[] <@ c.capabilities and 'description'=any(c.field_keys);
  if not found then raise exception 'Attivazione rifiutata. Verificare identità, grant e sospensione.'; end if;
end $$;
commit;
