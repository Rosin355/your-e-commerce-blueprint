-- Undo only this candidate. Retain all data, history, receipts and unrelated grants.
BEGIN;
SET LOCAL search_path = pg_catalog;
SET LOCAL lock_timeout = '4s';
DO $release$
DECLARE
  fn constant regprocedure := 'public.admin_update_product_field(uuid,text,uuid,text,jsonb,integer,text,text,text)'::regprocedure;
  before_src text;
  after_src text;
  changed integer;
  colors constant text[] := ARRAY['colore_fiore','colore_foglia'];
  owner_pin constant text := '38802cf87d1aed18ef1c2df1d45f34721c83d6014dddad63ce3232f679c19a3e';
  editor_pin constant text := '662530142e1193312bbc0ede6c314b9adb3c8acc4fb82561f4df359342c7a3de';
BEGIN
  SELECT prosrc INTO STRICT before_src FROM pg_proc WHERE oid=fn;
  IF md5(before_src) <> '45acd2b6a1dbe4f410959b0cf5a672cb' THEN RAISE EXCEPTION 'RPC has changed since rollout'; END IF;
  UPDATE public.admin_catalog_capabilities c
    SET field_keys=array_remove(array_remove(c.field_keys,colors[1]),colors[2])
    WHERE encode(sha256(convert_to(c.user_id::text,'UTF8')),'hex') IN (owner_pin,editor_pin)
      AND colors <@ c.field_keys;
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 2 THEN RAISE EXCEPTION 'Color grants changed since rollout'; END IF;
  after_src := overlay(before_src placing '' from strpos(before_src,'  -- OG-TODO-01: preserve')
    for strpos(before_src,$anchor$  IF p_field_key = ANY(v_pdp_keys) THEN$anchor$) - strpos(before_src,'  -- OG-TODO-01: preserve'));
  after_src := overlay(after_src placing '' from strpos(after_src,'  -- OG-TODO-01: check')
    for strpos(after_src,$anchor$  IF v_cur.is_locked
$anchor$) - strpos(after_src,'  -- OG-TODO-01: check'));
  IF md5(after_src) IS DISTINCT FROM 'e128c5e43154ee9bcad2438f74452ece' THEN
    RAISE EXCEPTION 'Unexpected OG-TODO-01 target body';
  END IF;
  -- Keep the exact installed signature, attributes, owner and ACL.
  EXECUTE replace(pg_get_functiondef(fn), before_src, after_src);
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=fn) IS DISTINCT FROM 'e128c5e43154ee9bcad2438f74452ece' THEN
    RAISE EXCEPTION 'RPC verification failed';
  END IF;
END
$release$;
COMMIT;
