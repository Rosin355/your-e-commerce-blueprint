DO $fix$
DECLARE
  owner_id uuid := '7c7cf913-b565-4931-9bc9-7f9b82e2be92';
  keys text[] := ARRAY['attributi_prodotto','origini_e_habitat','conosci_meglio_la_tua_pianta','come_prendersene_cura','care_info','curiosita'];
  original_keys text[] := ARRAY['title','description','short_description','optimized_description','seo_title','seo_description','nome_botanico','nome_comune','periodo_di_fioritura','periodo_di_messa_a_dimora','periodo_di_raccolta','periodo_ottimale_di_potatura','difficolta_di_coltivazione','faq','key_benefits','key_features','special_bullets'];
  f regprocedure := 'public.admin_update_product_field(uuid,text,uuid,text,jsonb,integer,text,text,text)'::regprocedure;
  ddl text;
BEGIN
  IF NOT EXISTS(SELECT FROM auth.users u WHERE u.id=owner_id AND u.email_confirmed_at IS NOT NULL)
    OR NOT EXISTS(SELECT FROM public.user_roles WHERE user_id=owner_id AND role::text='admin')
    OR NOT EXISTS(SELECT FROM public.user_roles WHERE user_id=owner_id AND role::text='editor')
    OR NOT EXISTS(SELECT FROM public.user_roles WHERE user_id='19f12250-ae40-4b75-8c55-7143f7c46891' AND role::text='editor')
    OR EXISTS(SELECT FROM public.user_roles WHERE user_id='19f12250-ae40-4b75-8c55-7143f7c46891' AND role::text IN ('admin','tech_admin'))
    THEN RAISE EXCEPTION 'Identità/ruoli diversi dal preflight'; END IF;
  IF NOT EXISTS(SELECT FROM public.admin_catalog_capabilities WHERE user_id=owner_id AND enabled AND 'edit'=ANY(capabilities) AND field_keys=original_keys)
    THEN RAISE EXCEPTION 'Grant nominativo diverso dallo snapshot'; END IF;
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=f)<>'65dbc32660d11383fff955705f3184e2'
    THEN RAISE EXCEPTION 'RPC diversa dalla baseline'; END IF;
  IF (SELECT count(*) FROM public.product_field_definitions WHERE key=ANY(keys) AND visible AND editable AND applies_to IN ('product','both'))<>6
    THEN RAISE EXCEPTION 'Registro dei sei campi incompatibile'; END IF;
  ddl := pg_get_functiondef(f);
  ddl := replace(ddl,
    'JOIN public.marco_editor_budget b ON b.id AND b.ai_policy_version=1 AND b.ai_editor_id=c.user_id',
    'JOIN public.marco_editor_budget b ON b.id AND ((b.ai_policy_version=1 AND b.ai_editor_id=c.user_id) OR (c.user_id=''7c7cf913-b565-4931-9bc9-7f9b82e2be92''::uuid AND v_actor_is_admin))');
  EXECUTE ddl;
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=f)<>'e128c5e43154ee9bcad2438f74452ece'
    THEN RAISE EXCEPTION 'Firma finale RPC inattesa'; END IF;
  UPDATE public.admin_catalog_capabilities SET field_keys=field_keys || keys
    WHERE user_id=owner_id AND field_keys=original_keys;
  IF NOT FOUND THEN RAISE EXCEPTION 'Grant non aggiornato'; END IF;
END $fix$;
