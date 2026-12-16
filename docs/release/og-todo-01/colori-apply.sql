-- Candidate only. Run atomically after explicit approval and the API deployment.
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
  IF md5(before_src) <> 'e128c5e43154ee9bcad2438f74452ece' THEN RAISE EXCEPTION 'RPC baseline changed'; END IF;
  IF (SELECT count(*) FROM public.product_field_definitions d WHERE d.key=ANY(colors)
      AND d.field_group='botanical' AND d.visible AND d.editable AND d.publishable
      AND d.manual_only AND NOT d.ai_allowed AND d.applies_to='both' AND d.data_type='text' AND d.editor_type='text'
      AND d.shopify_mapping::jsonb=jsonb_build_object('type','metafield','namespace','custom','key',d.key)) <> 2
  THEN RAISE EXCEPTION 'Color definitions changed'; END IF;

  UPDATE public.admin_catalog_capabilities c SET field_keys=c.field_keys || colors
    FROM auth.users u
    WHERE u.id=c.user_id AND u.deleted_at IS NULL AND (u.banned_until IS NULL OR u.banned_until<now())
      AND c.enabled AND ARRAY['edit','sync'] <@ c.capabilities AND NOT (c.field_keys && colors)
      AND EXISTS (SELECT FROM public.user_roles r WHERE r.user_id=c.user_id AND r.role::text='editor')
      AND (
        (encode(sha256(convert_to(c.user_id::text,'UTF8')),'hex')=owner_pin
          AND EXISTS (SELECT FROM public.user_roles r WHERE r.user_id=c.user_id AND r.role::text='admin'))
        OR (encode(sha256(convert_to(c.user_id::text,'UTF8')),'hex')=editor_pin
          AND EXISTS (SELECT FROM public.marco_editor_budget b WHERE b.id AND b.ai_policy_version=1 AND b.ai_editor_id=c.user_id))
      );
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 2 THEN RAISE EXCEPTION 'Expected two verified profiles with neither key'; END IF;

  after_src := replace(before_src, $anchor$  IF p_field_key = ANY(v_pdp_keys) THEN$anchor$, $patch$  -- OG-TODO-01: preserve the existing versioned, audited write path.
  IF p_field_key IN ('colore_fiore','colore_foglia') THEN
    IF p_action IS DISTINCT FROM 'update_field' OR NOT EXISTS (
      SELECT FROM public.admin_catalog_capabilities c
      JOIN public.user_roles r ON r.user_id=c.user_id AND r.role::text='editor'
      WHERE c.user_id=p_actor AND c.enabled AND 'edit'=ANY(c.capabilities)
        AND p_field_key=ANY(c.field_keys)
        AND (
          (encode(sha256(convert_to(c.user_id::text,'UTF8')),'hex')='38802cf87d1aed18ef1c2df1d45f34721c83d6014dddad63ce3232f679c19a3e'
            AND EXISTS (SELECT FROM public.user_roles a WHERE a.user_id=p_actor AND a.role::text='admin'))
          OR (encode(sha256(convert_to(c.user_id::text,'UTF8')),'hex')='662530142e1193312bbc0ede6c314b9adb3c8acc4fb82561f4df359342c7a3de'
            AND EXISTS (SELECT FROM public.marco_editor_budget b WHERE b.id AND b.ai_policy_version=1 AND b.ai_editor_id=p_actor))
        )
    ) THEN RETURN jsonb_build_object('ok',false,'code','FORBIDDEN'); END IF;

    IF (v_def.field_group='botanical' AND v_def.visible AND v_def.editable AND v_def.publishable
        AND v_def.manual_only AND NOT v_def.ai_allowed AND v_def.applies_to='both'
        AND v_def.editor_type='text' AND v_def.data_type='text'
        AND v_def.shopify_mapping::jsonb=jsonb_build_object('type','metafield','namespace','custom','key',p_field_key)
       ) IS NOT TRUE OR NOT EXISTS (
         SELECT FROM public.products p WHERE p.id=p_product_id AND p.is_active
           AND p.entity_type IN ('simple','variable') AND btrim(p.sku)<>''
       ) THEN RETURN jsonb_build_object('ok',false,'code','FIELD_NOT_EDITABLE'); END IF;

    IF jsonb_typeof(p_value) IS DISTINCT FROM 'string' OR length(p_value #>> '{}') > 128
       OR (p_value #>> '{}') IS DISTINCT FROM (
         SELECT string_agg(name, ', ' ORDER BY pos)
         FROM unnest(ARRAY['Bianco','Rosa','Rosso','Viola','Blu','Giallo','Arancione','Verde','Bordeaux','Argento','Crema'])
              WITH ORDINALITY AS palette(name,pos)
         WHERE name=ANY(string_to_array(p_value #>> '{}', ', '))
       ) THEN RETURN jsonb_build_object('ok',false,'code','VALIDATION_ERROR'); END IF;

    -- Reuse the two existing first-write gates, including the unlocked manual draft.
    v_pdp_allowed := true;
  END IF;

$patch$ || $anchor$  IF p_field_key = ANY(v_pdp_keys) THEN$anchor$);
  after_src := replace(after_src, $anchor$  IF v_cur.is_locked
$anchor$, $patch$  -- OG-TODO-01: check the row after FOR UPDATE, including for the owner.
  IF p_field_key IN ('colore_fiore','colore_foglia') AND (
      v_cur.is_locked OR v_cur.publish_blocked OR v_cur.value_number IS NOT NULL OR v_cur.value_json IS NOT NULL
      OR NOT EXISTS (SELECT FROM public.products p WHERE p.id=p_product_id AND p.sku=v_cur.sku)
      OR EXISTS (
        SELECT FROM regexp_split_to_table(v_cur.value_text, '[,;|]') AS token(name)
        WHERE lower(btrim(name)) <> ALL(ARRAY['bianco','rosa','rosso','viola','blu','giallo','arancione','verde','bordeaux','argento','crema'])
      )
  ) THEN RETURN jsonb_build_object('ok',false,'code','FIELD_NOT_EDITABLE'); END IF;

$patch$ || $anchor$  IF v_cur.is_locked
$anchor$);
  IF md5(after_src) IS DISTINCT FROM '45acd2b6a1dbe4f410959b0cf5a672cb' THEN
    RAISE EXCEPTION 'Unexpected OG-TODO-01 target body';
  END IF;
  -- Keep the exact installed signature, attributes, owner and ACL.
  EXECUTE replace(pg_get_functiondef(fn), before_src, after_src);
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=fn) IS DISTINCT FROM '45acd2b6a1dbe4f410959b0cf5a672cb' THEN
    RAISE EXCEPTION 'RPC verification failed';
  END IF;
END
$release$;
COMMIT;
