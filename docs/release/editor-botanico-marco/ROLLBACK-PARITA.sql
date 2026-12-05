\set ON_ERROR_STOP on
BEGIN;
CREATE TEMP TABLE parity_operator ON COMMIT DROP AS
SELECT :'marco_uuid'::uuid AS id, lower(:'marco_email') AS email;
UPDATE public.product_field_definitions SET editable=false,visible=false,publishable=false WHERE key='attributi_prodotto';
DO $rpc$
DECLARE f regprocedure := 'public.admin_update_product_field(uuid,text,uuid,text,jsonb,integer,text,text,text)'::regprocedure;
  ddl text;
BEGIN
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=f) <> '65dbc32660d11383fff955705f3184e2' THEN
    RAISE EXCEPTION 'Versione RPC inattesa. Transazione annullata.'; END IF;
  ddl := pg_get_functiondef(f);
  ddl := replace(ddl, $old$'manual', NULL, NULL, (v_def.manual_only AND NOT v_pdp_allowed),$old$, $new$'manual', NULL, NULL, v_def.manual_only,$new$);
  ddl := replace(ddl, $old$v_pdp_allowed OR (v_def.manual_only AND v_actor_is_admin)$old$, $new$(v_def.manual_only AND v_actor_is_admin)$new$);
  ddl := replace(ddl, $old$  IF p_field_key = ANY(v_pdp_keys) THEN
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
    FROM public.product_current_values$old$, $new$  SELECT * INTO v_cur
    FROM public.product_current_values$new$);
  ddl := replace(ddl, $old$  v_pdp_keys text[] := ARRAY['attributi_prodotto','origini_e_habitat','conosci_meglio_la_tua_pianta','come_prendersene_cura','care_info','curiosita']::text[];
  v_pdp_allowed boolean := false;
  v_months text[]$old$, $new$  v_months text[]$new$);
  EXECUTE ddl;
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=f) <> '322b9784b4479eaa594e31eeadeb8ebb' THEN RAISE EXCEPTION 'Firma RPC inattesa'; END IF;
END $rpc$;
DO $grant$
DECLARE keys text[] := ARRAY['attributi_prodotto','origini_e_habitat','conosci_meglio_la_tua_pianta','come_prendersene_cura','care_info','curiosita']::text[];
BEGIN
  UPDATE public.admin_catalog_capabilities c SET field_keys=ARRAY(SELECT k FROM unnest(c.field_keys) k WHERE NOT k=ANY(keys))
  FROM auth.users u, parity_operator i WHERE c.user_id=i.id AND u.id=i.id AND lower(u.email)=i.email AND keys <@ c.field_keys;
  IF NOT FOUND THEN RAISE EXCEPTION 'Identità o grant iniziali diversi dal verbale'; END IF;
END $grant$;
COMMIT;
