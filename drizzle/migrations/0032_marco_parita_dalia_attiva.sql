CREATE TEMP TABLE parity_operator ON COMMIT DROP AS
SELECT u.id, lower(u.email) AS email FROM auth.users u WHERE u.id='19f12250-ae40-4b75-8c55-7143f7c46891'::uuid;
DO $$ BEGIN
  IF EXISTS(SELECT FROM public.product_field_definitions WHERE key='attributi_prodotto' AND (visible OR editable OR publishable))
    THEN RAISE EXCEPTION 'Attributi già attivi: verificare la proprietà del registro'; END IF;
END $$;
INSERT INTO public.product_field_definitions
  (key,label,field_group,data_type,editor_type,applies_to,editable,visible,publishable,manual_only,ai_allowed,protected_on_reimport,shopify_mapping)
VALUES ('attributi_prodotto','Specifiche rapide','botanical','json','json','product',true,true,true,false,false,true,
  '{"type":"metafield","namespace":"custom","key":"attributi_prodotto"}')
ON CONFLICT (key) DO UPDATE SET editable=true,visible=true,publishable=true
WHERE NOT product_field_definitions.visible AND NOT product_field_definitions.editable
  AND NOT product_field_definitions.publishable AND product_field_definitions.label=excluded.label
  AND product_field_definitions.shopify_mapping=excluded.shopify_mapping
  AND product_field_definitions.field_group=excluded.field_group
  AND product_field_definitions.applies_to=excluded.applies_to AND NOT product_field_definitions.ai_allowed AND product_field_definitions.protected_on_reimport;
DO $check$
BEGIN
  IF (SELECT count(*) FROM public.product_field_definitions d WHERE d.key=ANY(ARRAY['attributi_prodotto','origini_e_habitat','conosci_meglio_la_tua_pianta','come_prendersene_cura','care_info','curiosita']::text[])
    AND d.visible AND d.editable AND d.publishable AND d.applies_to IN ('both','product')
    AND d.manual_only=(d.key='curiosita')
    AND d.shopify_mapping @> jsonb_build_object('type','metafield','namespace','custom','key',d.key)
    AND ((d.key='attributi_prodotto' AND d.data_type='json' AND d.editor_type='json')
      OR (d.key<>'attributi_prodotto' AND d.data_type='text' AND d.editor_type='textarea')))<>6
    THEN RAISE EXCEPTION 'Registro PDP incompatibile'; END IF;
END $check$;
DO $rpc$
DECLARE f regprocedure := 'public.admin_update_product_field(uuid,text,uuid,text,jsonb,integer,text,text,text)'::regprocedure;
  ddl text;
BEGIN
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=f) <> '322b9784b4479eaa594e31eeadeb8ebb' THEN
    RAISE EXCEPTION 'Versione RPC inattesa. Transazione annullata.'; END IF;
  ddl := pg_get_functiondef(f);
  ddl := replace(ddl, $old$  v_months text[]$old$, $new$  v_pdp_keys text[] := ARRAY['attributi_prodotto','origini_e_habitat','conosci_meglio_la_tua_pianta','come_prendersene_cura','care_info','curiosita']::text[];
  v_pdp_allowed boolean := false;
  v_months text[]$new$);
  ddl := replace(ddl, $old$  SELECT * INTO v_cur
    FROM public.product_current_values$old$, $new$  IF p_field_key = ANY(v_pdp_keys) THEN
    v_pdp_allowed := EXISTS (
      SELECT FROM public.admin_catalog_capabilities c
      JOIN public.marco_editor_budget b ON b.id AND b.ai_policy_version=1 AND b.ai_editor_id=c.user_id
      WHERE c.user_id=p_actor AND c.enabled AND v_actor_can_write
        AND 'edit'=ANY(c.capabilities) AND p_field_key=ANY(c.field_keys)
    );
    IF NOT v_actor_is_admin AND NOT v_pdp_allowed THEN
      RETURN jsonb_build_object('ok',false,'code','FORBIDDEN');
    END IF;
    IF p_action='update_field' AND p_field_key='attributi_prodotto' THEN
      IF jsonb_typeof(p_value) IS DISTINCT FROM 'array' THEN
        RETURN jsonb_build_object('ok',false,'code','VALIDATION_ERROR');
      END IF;
      IF jsonb_array_length(p_value)=0 OR EXISTS (
        SELECT FROM jsonb_array_elements(p_value) a
        WHERE CASE WHEN jsonb_typeof(a)='object' THEN
          (a - 'key' - 'value') <> '{}'::jsonb OR jsonb_typeof(a->'key') IS DISTINCT FROM 'string'
          OR jsonb_typeof(a->'value') IS DISTINCT FROM 'string'
          OR btrim(a->>'key')='' OR btrim(a->>'value')=''
          ELSE true END
      ) THEN RETURN jsonb_build_object('ok',false,'code','VALIDATION_ERROR'); END IF;
    END IF;
  END IF;

  SELECT * INTO v_cur
    FROM public.product_current_values$new$);
  ddl := replace(ddl, $old$(v_def.manual_only AND v_actor_is_admin)$old$, $new$v_pdp_allowed OR (v_def.manual_only AND v_actor_is_admin)$new$);
  ddl := replace(ddl, $old$'manual', NULL, NULL, v_def.manual_only,$old$, $new$'manual', NULL, NULL, (v_def.manual_only AND NOT v_pdp_allowed),$new$);
  EXECUTE ddl;
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=f) <> '65dbc32660d11383fff955705f3184e2' THEN RAISE EXCEPTION 'Firma RPC inattesa'; END IF;
END $rpc$;
DO $grant$
DECLARE keys text[] := ARRAY['attributi_prodotto','origini_e_habitat','conosci_meglio_la_tua_pianta','come_prendersene_cura','care_info','curiosita']::text[];
BEGIN
  IF EXISTS (
    SELECT FROM public.admin_catalog_capabilities c, parity_operator i
    WHERE c.user_id<>i.id AND c.enabled AND c.field_keys && keys
  ) THEN RAISE EXCEPTION 'Grant PDP già presente su un altro operatore'; END IF;
  UPDATE public.admin_catalog_capabilities c SET field_keys=c.field_keys || keys
  FROM public.marco_editor_budget b, auth.users u, parity_operator i
  WHERE b.id AND b.ai_policy_version=1 AND b.ai_editor_id=i.id AND u.id=i.id
    AND lower(u.email)=i.email AND u.email_confirmed_at IS NOT NULL
    AND c.user_id=i.id AND c.enabled AND ARRAY['edit','sync','drafts','ai']::text[] <@ c.capabilities
    AND EXISTS (SELECT FROM public.user_roles r WHERE r.user_id=i.id AND r.role::text='editor')
    AND NOT EXISTS (SELECT FROM public.user_roles r WHERE r.user_id=i.id AND r.role::text IN ('admin','tech_admin')) AND NOT (keys && c.field_keys);
  IF NOT FOUND THEN RAISE EXCEPTION 'Identità o grant iniziali diversi dal verbale'; END IF;
END $grant$;