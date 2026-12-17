-- Reference only. Native Lovable migration, inside its transaction.
SET LOCAL search_path = pg_catalog;
SET LOCAL lock_timeout = '4s';
DO $release$
DECLARE
  fn constant regprocedure := 'public.admin_update_product_field(uuid,text,uuid,text,jsonb,integer,text,text,text)'::regprocedure;
  before_src text;
  after_src text;
BEGIN
  SELECT prosrc INTO STRICT before_src FROM pg_proc WHERE oid=fn;
  IF md5(before_src) <> '8ad717d74ae5b9ba44c8348cf3fe4fb9' THEN RAISE EXCEPTION 'RPC baseline changed'; END IF;
  after_src := replace(before_src, $anchor$    -- FAQ P0: first fill through the existing versioned command only.
    IF p_field_key = 'faq' THEN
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
      IF (v_def.visible AND v_def.editable AND v_def.publishable AND NOT v_def.manual_only
          AND v_def.data_type='json' AND v_def.editor_type='json'
          AND v_def.shopify_mapping::jsonb=jsonb_build_object('type','metafield','namespace','custom','key','faq_prodotto')
         ) IS NOT TRUE OR NOT EXISTS (
           SELECT FROM public.products p WHERE p.id=p_product_id AND p.is_active
             AND p.entity_type IN ('simple','variable') AND btrim(p.sku)<>''
         ) THEN RETURN jsonb_build_object('ok',false,'code','FIELD_NOT_EDITABLE'); END IF;
      IF jsonb_typeof(p_value) IS DISTINCT FROM 'array' THEN
        RETURN jsonb_build_object('ok',false,'code','VALIDATION_ERROR');
      END IF;
      IF jsonb_array_length(p_value)=0 OR EXISTS (
        SELECT FROM jsonb_array_elements(p_value) AS items(item)
        WHERE CASE WHEN jsonb_typeof(item)='object' THEN
          (item - 'question' - 'answer') <> '{}'::jsonb OR jsonb_typeof(item->'question') IS DISTINCT FROM 'string'
          OR jsonb_typeof(item->'answer') IS DISTINCT FROM 'string'
          OR (item->>'question') !~ '[^[:space:]]' OR (item->>'answer') !~ '[^[:space:]]'
        ELSE true END
      ) THEN RETURN jsonb_build_object('ok',false,'code','VALIDATION_ERROR'); END IF;
      v_client_creatable_missing_keys := array_append(v_client_creatable_missing_keys, 'faq');
    END IF;
    v_client_create_allowed := v_def.key = ANY (v_client_creatable_missing_keys) OR$anchor$, $patch$    v_client_create_allowed := v_def.key = ANY (v_client_creatable_missing_keys) OR$patch$);
  IF md5(after_src) <> '45acd2b6a1dbe4f410959b0cf5a672cb' THEN RAISE EXCEPTION 'Unexpected diff'; END IF;
  EXECUTE replace(pg_get_functiondef(fn), before_src, after_src);
  IF NOT EXISTS (SELECT FROM pg_proc WHERE oid=fn AND md5(prosrc)='45acd2b6a1dbe4f410959b0cf5a672cb' AND md5(proacl::text)='443894ca68a4724a48571c1101c329c3') THEN
    RAISE EXCEPTION 'RPC or ACL verification failed';
  END IF;
END
$release$;
