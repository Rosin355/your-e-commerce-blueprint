-- Dopo il riscontro indipendente in Users sostituire i due NULL nella sola copia privata.
-- Confrontare le due righe prima/dopo il change. Conservare le impronte nel fascicolo privato.
begin read only;
with operatori(profilo,id,ruolo_atteso) as (
  values ('titolare', null::uuid, 'admin'), ('Marco', null::uuid, 'editor')
)
select o.profilo,
       o.id is not null and (select count(distinct id)=2 from operatori)
         and exists(select from public.user_roles where user_id=o.id and role::text=o.ruolo_atteso) as ruolo_confermato,
       c.enabled, cardinality(c.capabilities) as capability, cardinality(c.field_keys) as campi,
       encode(sha256(convert_to(jsonb_build_array(
         (select array_agg(role::text order by role::text) from public.user_roles where user_id=o.id),
         c.enabled, array(select unnest(c.capabilities) order by 1),
         array(select unnest(c.field_keys) order by 1)
       )::text,'UTF8')),'hex') as impronta_baseline
from operatori o left join public.admin_catalog_capabilities c on c.user_id=o.id
order by o.profilo;
commit;
