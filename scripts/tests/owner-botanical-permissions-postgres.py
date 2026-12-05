"""Verifica il grant nominativo e i valori reali della RPC su un cluster effimero, solo socket."""
from pathlib import Path
from subprocess import check_output, run, DEVNULL
from tempfile import TemporaryDirectory
from uuid import uuid4

pg = Path('/bin/postgres').resolve().parent
release = Path('docs/release/editor-botanico-marco')
actor='19f12250-ae40-4b75-8c55-7143f7c46891'
owner='7c7cf913-b565-4931-9bc9-7f9b82e2be92'
other, product = (str(uuid4()) for _ in range(2))
keys = ['attributi_prodotto', 'origini_e_habitat', 'conosci_meglio_la_tua_pianta',
        'come_prendersene_cura', 'care_info', 'curiosita']
with TemporaryDirectory(dir='/tmp', prefix='og-parity-') as tmp:
    data = tmp + '/pg'
    run([pg/'initdb', '-D', data, '-U', 'test_owner', '-A', 'trust', '--no-locale'], check=True, stdout=DEVNULL)
    ctl = [pg/'pg_ctl', '-D', data]
    run([*ctl, '-o', f"-k {tmp} -c listen_addresses=''", '-l', tmp+'/server.log', '-w', 'start'], check=True)
    def sql(statement, success=True):
        result = run([pg/'psql', '-XAtq', '-v', 'ON_ERROR_STOP=1', '-h', tmp, '-U', 'test_owner', '-d', 'postgres'],
                     input=statement, text=True, capture_output=True)
        assert (result.returncode == 0) == success, result.stderr
        return result.stdout.strip()
    def apply(name, email='marco@example.invalid', success=True):
        sql(f'\\set marco_uuid {actor}\n\\set marco_email {email}\n'+(release/name).read_text(), success)
    def field(user,key,value,version):
        return sql(f"""SELECT admin_update_product_field('{user}','update_field','{product}','{key}',
          '{value}',{version},'{uuid4()}','fixture',null)->>'code'""")
    try:
        sql(Path('scripts/fixtures/admin-operational/bootstrap.sql').read_text())
        for prefix in ['20260817090243','20260817092126','20260817092153','20260817092305','20260817103437','20260817125535','20261006143000']:
            sql(next(Path('supabase/migrations').glob(prefix+'*.sql')).read_text())
        sql(next(Path('supabase/migrations').glob('20260923155153*.sql')).read_text())
        sql(next(Path('drizzle/migrations').glob('0016*.sql')).read_text())
        sql("""CREATE TABLE admin_catalog_capabilities(user_id uuid PRIMARY KEY, enabled boolean, capabilities text[], field_keys text[]);
          CREATE TABLE marco_editor_budget(id boolean PRIMARY KEY, ai_editor_id uuid, ai_policy_version int);
          ALTER TABLE auth.users ADD email text, ADD email_confirmed_at timestamptz;
          INSERT INTO product_field_definitions(key,label,editor_type,editable,publishable,shopify_mapping)
          VALUES ('short_description','Sintesi','textarea',true,true,'{}'),('short_intro','Intro','textarea',true,true,
          '{"type":"metafield","namespace":"custom","key":"short_intro"}') ON CONFLICT(key) DO UPDATE SET
          shopify_mapping=excluded.shopify_mapping,editable=true,publishable=true,editor_type='textarea';""")
        sql('BEGIN;\n'+next(Path('drizzle/migrations').glob('0021*.sql')).read_text()+'\nCOMMIT;')
        sql(f"""INSERT INTO auth.users VALUES ('{actor}','marco@example.invalid',now()),('{other}','other@example.invalid',now());
          INSERT INTO user_roles VALUES ('{actor}','editor'),('{other}','editor');
          INSERT INTO admin_catalog_capabilities VALUES ('{actor}',true,ARRAY['edit','sync','drafts','ai'],ARRAY['description']);
          INSERT INTO marco_editor_budget VALUES (true,'{actor}',1);
          INSERT INTO products(id,sku,entity_type) VALUES ('{product}','PDP-FIXTURE','simple');""")
        for key in keys[1:]:
            sql(f"""INSERT INTO product_field_definitions(key,label,field_group,data_type,editor_type,manual_only,editable,visible,publishable,shopify_mapping)
              VALUES ('{key}','Fixture','botanical','text','textarea',{str(key=='curiosita').lower()},true,true,true,
                jsonb_build_object('type','metafield','key','{key}','namespace','custom'))
              ON CONFLICT(key) DO UPDATE SET manual_only=excluded.manual_only,field_group='botanical',editable=true,
                visible=true,publishable=true,shopify_mapping=excluded.shopify_mapping,editor_type='textarea',data_type='text';""")
        apply('ATTIVA-PARITA.sql','altro@example.invalid',False)
        assert sql("select count(*) from product_field_definitions where key='attributi_prodotto'") == '0'
        sql(f"insert into admin_catalog_capabilities values('{other}',true,ARRAY['edit'],ARRAY['care_info'])")
        apply('ATTIVA-PARITA.sql',success=False)
        sql(f"update admin_catalog_capabilities set enabled=false where user_id='{other}'")
        apply('ATTIVA-PARITA.sql')
        sql("ALTER TABLE admin_catalog_capabilities ADD approved_reference text;")
        original_keys=['title','description','short_description','optimized_description','seo_title','seo_description','nome_botanico','nome_comune','periodo_di_fioritura','periodo_di_messa_a_dimora','periodo_di_raccolta','periodo_ottimale_di_potatura','difficolta_di_coltivazione','faq','key_benefits','key_features','special_bullets']
        grant="ARRAY["+','.join("'"+k+"'" for k in original_keys)+"]"
        sql(f"INSERT INTO auth.users VALUES('{owner}','owner@example.invalid',now()); INSERT INTO user_roles VALUES('{owner}','admin'),('{owner}','editor'); INSERT INTO admin_catalog_capabilities VALUES('{owner}',true,ARRAY['edit','sync'],{grant},'fixture');")
        before=sql(f"select row_to_json(c) from admin_catalog_capabilities c where user_id='{actor}'")
        budget=sql("select row_to_json(b) from marco_editor_budget b")
        sql("BEGIN;"+Path('docs/release/editor-botanico-marco/fix-notifiche-hud/up.sql').read_text()+"COMMIT;")
        for key in keys:
            value = '[{"key":"Famiglia","value":"Verificata"}]' if key == keys[0] else '"Testo verificato"'
            assert field(other,key,value,0)=='FORBIDDEN'
            field(actor,key,value,0)
            assert sql(f"select version from product_current_values where product_id='{product}' and field_key='{key}'")=='1',key
        # Six owner first writes, versions, history and no implicit other-staff grant.
        second_product=str(uuid4())
        sql(f"INSERT INTO products(id,sku,entity_type) VALUES('{second_product}','OWNER-FIXTURE','simple');")
        for key in keys:
            value='[{"key":"Famiglia","value":"Verificata"}]' if key==keys[0] else '"Testo verificato"'
            result=sql(f"SELECT admin_update_product_field('{owner}','update_field','{second_product}','{key}','{value}',0,'{uuid4()}','fixture',null)->>'ok'")
            assert result=='true',(key,result)
            assert sql(f"select version from product_current_values where product_id='{second_product}' and field_key='{key}'")=='1'
            assert sql(f"SELECT admin_update_product_field('{owner}','update_field','{second_product}','{key}','{value}',0,'{uuid4()}','fixture',null)->>'code'")=='VERSION_CONFLICT'
        assert field(actor,keys[0],'[{"key":"Famiglia"}]',1)=='VALIDATION_ERROR'
        assert sql(f"select row_to_json(c) from admin_catalog_capabilities c where user_id='{actor}'")==before
        assert sql("select row_to_json(b) from marco_editor_budget b")==budget
        count=sql("select count(*) from product_field_history")
        sql("BEGIN;"+Path('docs/release/editor-botanico-marco/fix-notifiche-hud/rollback.sql').read_text()+"COMMIT;")
        assert sql("select md5(prosrc) from pg_proc where proname='admin_update_product_field'")=='65dbc32660d11383fff955705f3184e2'
        assert sql(f"select field_keys= {grant} from admin_catalog_capabilities where user_id='{owner}'")=='t'
        assert sql("select count(*) from product_field_history")==count
        assert sql(f"select count(*) from product_current_values where product_id='{second_product}'")=='6'
        print('PASS sei prime scritture titolare, sei Marco, altri negati, versioni, JSON, budget/grant Marco invariati, rollback non distruttivo')
    finally:
        run([*ctl,'-m','fast','-w','stop'],check=True)
