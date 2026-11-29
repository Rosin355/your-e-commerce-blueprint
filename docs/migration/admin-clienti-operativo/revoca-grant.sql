-- SQL editor Lovable. Stessi UUID e riferimento della decisione originale.
begin;
lock table public.woo_archive_page_admins in share row exclusive mode;
do $revoke$
declare
  owner_id uuid := null;
  staff_id uuid := null;
  approval text := null;
begin
  if owner_id is null or staff_id is null or owner_id=staff_id or approval is null then
    raise exception 'Riferimenti mancanti';
  end if;
  delete from public.woo_archive_page_admins
    where user_id in (owner_id,staff_id) and approval_ref=approval;
end $revoke$;
select count(*) as grant_rimasti from public.woo_archive_page_admins;
rollback;
