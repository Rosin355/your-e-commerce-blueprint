-- Da applicare soltanto con nuova autorizzazione, come migrazione compensativa.
DO $rollback$
DECLARE f regprocedure := 'public.admin_update_product_field(uuid,text,uuid,text,jsonb,integer,text,text,text)'::regprocedure;
  keys text[] := ARRAY['attributi_prodotto','origini_e_habitat','conosci_meglio_la_tua_pianta','come_prendersene_cura','care_info','curiosita'];
  ddl text;
BEGIN
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=f)<>'e128c5e43154ee9bcad2438f74452ece' THEN RAISE EXCEPTION 'RPC successiva: rollback da rivalutare'; END IF;
  ddl := replace(pg_get_functiondef(f),
    'JOIN public.marco_editor_budget b ON b.id AND ((b.ai_policy_version=1 AND b.ai_editor_id=c.user_id) OR (c.user_id=''7c7cf913-b565-4931-9bc9-7f9b82e2be92''::uuid AND v_actor_is_admin))',
    'JOIN public.marco_editor_budget b ON b.id AND b.ai_policy_version=1 AND b.ai_editor_id=c.user_id');
  EXECUTE ddl;
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=f)<>'65dbc32660d11383fff955705f3184e2' THEN RAISE EXCEPTION 'Firma rollback inattesa'; END IF;
  UPDATE public.admin_catalog_capabilities c SET field_keys=ARRAY(SELECT k FROM unnest(c.field_keys) WITH ORDINALITY v(k,n) WHERE NOT k=ANY(keys) ORDER BY n)
    WHERE user_id='7c7cf913-b565-4931-9bc9-7f9b82e2be92' AND keys <@ field_keys;
  IF NOT FOUND THEN RAISE EXCEPTION 'Grant rollback incompatibile'; END IF;
END $rollback$;
