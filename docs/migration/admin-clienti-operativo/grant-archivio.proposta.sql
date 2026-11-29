-- SQL editor Lovable. In copia privata sostituire i tre NULL dopo verifica separata in Users.
-- Simulazione per default. Sostituire soltanto il ROLLBACK finale con COMMIT dopo GO.
begin;
lock table public.woo_archive_page_admins in share row exclusive mode;
do $grant$
declare
  owner_id uuid := null;
  staff_id uuid := null;
  approval text := null;
begin
  if owner_id is null or staff_id is null or owner_id=staff_id or approval is null
     or approval !~ '^[A-Za-z0-9_-]{1,64}$'
     or not exists(select from public.user_roles where user_id=owner_id and role::text='admin')
     or not exists(select from public.user_roles where user_id=staff_id and role::text='editor')
     or exists(select from public.woo_archive_page_admins where user_id not in (owner_id,staff_id)) then
    raise exception 'Verificare i due account personali, ruoli e perimetro';
  end if;
  insert into public.woo_archive_page_admins(user_id,approval_ref)
    values(owner_id,approval),(staff_id,approval) on conflict(user_id) do nothing;
end $grant$;
select count(*) as grant_personali from public.woo_archive_page_admins;
rollback;
