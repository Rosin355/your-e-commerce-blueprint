-- Revoca selettiva del solo change. Usare il riferimento univoco registrato nel verbale privato.
\set ON_ERROR_STOP on
\if :{?owner_id}
\else
\prompt 'UUID titolare del change originale: ' owner_id
\prompt 'UUID Marco del change originale: ' staff_id
\prompt 'Riferimento originale del change: ' approval_ref
\endif
\if :{?apply_change}
\else
\set apply_change off
\endif
begin;
lock table woo_archive.page_admins in share row exclusive mode;
with revoked as (
  delete from woo_archive.page_admins
  where user_id in (:'owner_id'::uuid, :'staff_id'::uuid) and approval_ref=:'approval_ref'
  returning 1
)
select count(*) as grant_da_ritirare from revoked;
\if :apply_change
commit;
\else
rollback;
\endif
