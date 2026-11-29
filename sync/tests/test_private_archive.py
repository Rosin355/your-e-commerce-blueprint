"""End-to-end sul solo cluster effimero locale, privo di dati e credenziali reali."""
import csv
import hashlib
import importlib.util
import http.client
from unittest.mock import patch
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
MIGRATION = ROOT/'sync/history/migrations/woo-archive-cloud.sql'
IMPORTER = ROOT/'sync/history/import-private-archive.py'
OWNER, MARCO, CLIENT = ['00000000-0000-4000-8000-%012d' % i for i in (1, 2, 3)]


class ArchiveTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        cls.folder = Path(cls.temp.name)
        cluster = cls.folder/'pg'
        cls.pg = ['pg_ctl','-D',str(cluster)]
        subprocess.run(['initdb','-A','trust','-U','postgres','-E','UTF8','--no-locale','-D',cluster],
                       check=True,stdout=subprocess.DEVNULL)
        subprocess.run(cls.pg+['-l',str(cls.folder/'pg.log'),'-o',
                       f"-c listen_addresses='' -k '{cls.folder}'",'start','-w'],check=True,stdout=subprocess.DEVNULL)
        cls.addClassCleanup(cls.temp.cleanup)
        cls.addClassCleanup(subprocess.run,cls.pg+['stop','-m','fast','-w'],check=True,stdout=subprocess.DEVNULL)
        service = cls.folder/'service.conf'
        service.write_text(f'[fixture]\nhost={cls.folder}\ndbname=postgres\nuser=postgres\n')
        cls.env = {k:v for k,v in os.environ.items() if not k.startswith('PG')}
        cls.env.update(PGSERVICE='fixture',PGSERVICEFILE=str(service))
        cls.sql(f"""
            create role anon; create role authenticated; create role service_role;
            create schema supabase_migrations; create table supabase_migrations.schema_migrations(version text);
            alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
            alter default privileges in schema public grant all on sequences to anon,authenticated,service_role;
            create schema auth; create type public.app_role as enum('admin','tech_admin','editor');
            create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz default now(), deleted_at timestamptz, banned_until timestamptz);
            create table auth.sessions(id uuid,user_id uuid,not_after timestamptz);
            insert into auth.users(id) values ('{OWNER}'),('{MARCO}'),('{CLIENT}');
            insert into auth.sessions(id,user_id) select id,id from auth.users;
            create table public.user_roles(user_id uuid,role public.app_role);
            create function auth.jwt() returns jsonb language sql stable as
              $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{{}}')::jsonb$$;
            create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;
            create function auth.role() returns text language sql stable as $$select auth.jwt()->>'role'$$;
            insert into public.user_roles values ('{OWNER}','admin'),('{MARCO}','editor');
        """)
        cls.sql((ROOT/'drizzle/migrations/0019_restrict_role_checks_to_self_or_trusted_service.sql').read_text())
        cls.sql(MIGRATION.read_text())


    @classmethod
    def sql(cls,stmt,ok=True):
        p=subprocess.run(['psql','-XAtq','-v','ON_ERROR_STOP=1'],input=stmt,env=cls.env,
                         capture_output=True,text=True)
        if ok and p.returncode:
            raise AssertionError(p.stderr)
        if not ok:
            assert p.returncode and ('permission denied' in p.stderr or 'Accesso Admin richiesto' in p.stderr
                                     or 'Parametri archivio non validi' in p.stderr or 'audit offline' in p.stderr),p.stderr
        return p.stdout.strip()

    def setUp(self):
        self.sql('truncate public.woo_archive_page_admins, public.woo_archive_audit, public.woo_archive_customers, public.woo_archive_marketing_events')

    def call(self, who, action, args='',role='service_role',ok=True):
        actor = f"'{who}'" if who else 'null'
        output=self.sql(f"set role {role}; select public.woo_archive_read({actor},'{action}'{args});",ok)
        if not ok: return None
        receipt = json.loads(output)
        self.assertEqual(self.sql(f"set role service_role; select public.woo_archive_audit_committed({actor},{int(receipt['audit_id'])})"),'t')
        return receipt['data']

    def test_cloud_cohort(self):
        spec = importlib.util.spec_from_file_location('archive_import',IMPORTER)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        path = self.folder/'woocommerce-synthetic.csv'
        with path.open('w',newline='') as csvfile:
            writer=csv.writer(csvfile)
            writer.writerow(['ID','roles','first_name','last_name','user_email','orders','session_tokens'])
            for i in range(1,5454):
                writer.writerow([i,'customer' if i<=5450 else 'author','Èlia','Demo',f'demo{i}@example.invalid',
                                 int(i<=857)+int(i<=95)+int(i==5453),'SECRET_FIXTURE'])
        with path.open(newline='') as csvfile:
            rows,accounts=module.project(csvfile)
        self.assertEqual(accounts,5453)
        payload=module.payload_for(rows)
        self.assertNotIn(b'SECRET_FIXTURE',payload)
        self.assertEqual(len(json.loads(payload)),5450)
        self.assertEqual(subprocess.run([sys.executable,IMPORTER,path,'--simulate'],capture_output=True).returncode,0)
        private=self.folder/'operator-ticket'
        args=[sys.executable,IMPORTER,path,'--prepare-transfer','import','--private-dir',private,'--reference','fixture']
        self.assertEqual(subprocess.run(args,capture_output=True).returncode,0)
        self.assertNotEqual(subprocess.run(args,capture_output=True).returncode,0)
        cfg=json.loads((private/'cloud-secret.json').read_text())
        self.assertEqual(cfg['payload_sha256'],hashlib.sha256(payload).hexdigest())
        self.assertEqual(cfg['token_sha256'],hashlib.sha256((private/'ticket').read_bytes()).hexdigest())
        self.assertEqual((private/'ticket').stat().st_mode & 0o777,0o600)
        server = subprocess.Popen(['deno','run','--no-config','--allow-read='+str(private),
                '--allow-run=psql','--allow-net=127.0.0.1','--allow-env',ROOT/'sync/tests/archive-edge-fixture.ts',
                private/'cloud-secret.json'], env=self.env, stdout=subprocess.PIPE, text=True)
        def cleanup():
            server.terminate()
            server.wait(timeout=10)
            server.stdout.close()
        self.addCleanup(cleanup)
        port=int(server.stdout.readline())
        def local_transport(host, timeout):
            self.assertEqual(host,'iekwvvihjwghosqdxrdi.supabase.co')
            return http.client.HTTPConnection('127.0.0.1',port,timeout=timeout)
        with patch.object(module.http.client,'HTTPSConnection',local_transport):
            self.assertEqual(module.transfer(private/'ticket',module.probe_payload(private/'ticket'),'probe'),'reachable')
            with self.assertRaises(ValueError):
                module.transfer(private/'ticket',payload.replace(b'demo1@',b'other@'),'import')
            self.assertEqual(module.transfer(private/'ticket',payload,'import'),'imported')
            self.assertEqual(module.transfer(private/'ticket',payload,'import'),'reconciled')
        def transfer(operation='import',data=payload,role='service_role',ok=True):
            stmt=f"set role {role}; select public.woo_archive_transfer('{operation}',$fixture${data.decode()}$fixture$,'fixture');"
            result=subprocess.run(['psql','-XAtq','-v','ON_ERROR_STOP=1'],input=stmt,text=True,env=self.env,capture_output=True)
            self.assertEqual(result.returncode==0,ok,result.stderr[:200])
            return json.loads(result.stdout) if ok else None
        for role in ['anon','authenticated']:
            transfer(role=role,ok=False)
        transfer(data=b'[]',ok=False)
        self.assertEqual(transfer()['outcome'],'reconciled')
        self.assertEqual(self.sql("select count(*) from public.woo_archive_audit where action='import'"),'1')
        self.assertEqual(self.sql("select count(*) from public.woo_archive_customer_marketing where marketing_status='unknown'"),'5450')
        transfer(data=payload.replace(b'demo1@',b'other@'),ok=False)
        self.sql(f"insert into public.woo_archive_page_admins(user_id,approval_ref) values ('{OWNER}','fixture')")
        transfer('rollback',ok=False)
        self.sql('delete from public.woo_archive_page_admins')
        self.sql("""insert into public.woo_archive_marketing_events(woo_id,email_digest,status,source_kind,evidence_ref,effective_at)
                   select woo_id,sha256(convert_to(email,'UTF8')),'opposed','customer_request','fixture',now()
                   from public.woo_archive_customers where woo_id=1""")
        transfer('rollback',ok=False)
        self.sql('delete from public.woo_archive_marketing_events')  # Solo fixture.
        self.assertEqual(transfer('rollback'),{'outcome':'withdrawn','customers':0})
        transfer('rollback',ok=False)
        transfer(ok=False)

        # Nuovo lotto isolato: stessa fonte, la decisione autorizza solo due ID sintetici.
        self.setUp()
        scope_path=self.folder/'scope.json'
        scope_path.touch(mode=0o600)
        scope={'reference':'fixture','customers':2,'buyers':1,'purchases':2,'woo_ids':[1,5450]}
        scope_path.write_text(json.dumps(scope))
        filtered,_=module.select_scope(rows,scope_path)
        restricted=module.payload_for(filtered)
        cmd=args.copy()
        cmd[cmd.index(private)]=self.folder/'scoped-import'
        cmd.extend(['--scope-file',scope_path])
        self.assertEqual(subprocess.run(cmd,capture_output=True).returncode,0)
        def configure_ticket(folder):
            (private/'cloud-secret.json').write_bytes((folder/'cloud-secret.json').read_bytes())
            (private/'ticket').write_bytes((folder/'ticket').read_bytes())
        configure_ticket(self.folder/'scoped-import')
        with patch.object(module.http.client,'HTTPSConnection',local_transport):
            with patch.object(module.http.client,'HTTPSConnection',side_effect=AssertionError('chiamata prematura')):
                with self.assertRaises(ValueError): module.transfer(private/'ticket',payload,'import')
            self.assertEqual(module.transfer(private/'ticket',restricted,'import'),'imported')
            self.assertEqual(module.transfer(private/'ticket',restricted,'import'),'reconciled')
            self.assertEqual(self.sql('select count(*),sum(purchases),count(*) filter(where purchases>0) from public.woo_archive_customers'),'2|2|1')
            self.assertEqual(self.sql("select count(*) from public.woo_archive_customers where woo_id not in (1,5450)"),'0')
            cmd[cmd.index('import')]='rollback'
            cmd[cmd.index(self.folder/'scoped-import')]=self.folder/'scoped-rollback'
            self.assertEqual(subprocess.run(cmd,capture_output=True).returncode,0)
            configure_ticket(self.folder/'scoped-rollback')
            self.assertEqual(module.transfer(private/'ticket',restricted,'rollback'),'withdrawn')
        self.assertEqual(self.sql('select count(*) from public.woo_archive_customers'),'0')
        for overrides in [{'woo_ids':[1,1]}, {'woo_ids':[1,5453]}, {'woo_ids':[]}, {'purchases':0}]:
            scope_path.write_text(json.dumps({**scope,**overrides}))
            with self.assertRaises(ValueError): module.select_scope(rows,scope_path)

    def test_full_cycle(self):
        special = 'Città "Blu"\tA\nB\\C'
        self.sql("""insert into public.woo_archive_customers
            select n,'Nome','Demo','demo'||n||'@example.invalid',n%2 from generate_series(1,53)n""")
        self.sql(f"update public.woo_archive_customers set last_name=$name${special}$name$ where woo_id=53")
        self.call(OWNER,'list',ok=False)
        self.sql(f"insert into public.woo_archive_page_admins(user_id,approval_ref) values ('{OWNER}','TEST')")
        page=self.call(OWNER,'list')
        self.assertEqual((page['accounts'],page['buyers'],page['purchases'],len(page['rows'])),(53,27,27,50))
        self.assertEqual(self.call(OWNER,'list',",'','all',1")['rows'][0]['id'],'51')
        self.assertEqual(self.call(OWNER,'list',",'DEMO1@','with'")['total'],1)
        self.assertEqual(self.call(OWNER,'list',",'Nome Demo','without'")['total'],26)
        self.assertEqual(self.call(OWNER,'list',",'53'")['total'],1)
        self.assertEqual(self.call(OWNER,'detail',",p_id=>53")['last_name'],special)
        detail=self.call(OWNER,'detail',",p_id=>1")
        self.assertEqual(detail['marketing_status'],'unknown')
        self.assertIsNone(detail['evidence_ref'])
        self.assertEqual(page['rows'][0]['email'],detail['email'])
        self.assertEqual(self.call(OWNER,'list',",p_marketing=>'eligible'")['total'],0)
        self.call(OWNER,'export',",p_purpose=>'verifica_newsletter'",ok=False)
        def marketing(wid,status,source,date,ref):
            self.sql(f"""insert into public.woo_archive_marketing_events(woo_id,email_digest,status,source_kind,effective_at,evidence_ref)
                select woo_id,sha256(convert_to(lower(trim(email)),'UTF8')),'{status}','{source}','{date}','{ref}'
                from public.woo_archive_customers where woo_id={wid}""")
        marketing(1,'consented','consent_record','2025-01-01','fixture-consent')
        self.assertEqual(self.call(OWNER,'list',",p_marketing=>'eligible'")['total'],1)
        self.assertEqual(self.call(OWNER,'detail',",p_id=>1")['evidence_ref'],'fixture-consent')
        self.assertEqual(len(self.call(OWNER,'export',",p_marketing=>'eligible',p_purpose=>'verifica_newsletter'")['rows']),1)
        self.sql("update public.woo_archive_customers set email='demo1@example.invalid' where woo_id=2")
        self.assertEqual(self.call(OWNER,'detail',",p_id=>2")['marketing_status'],'unknown')
        marketing(2,'unsubscribed','unsubscribe_record','2025-01-01','fixture-stop')
        self.assertEqual(self.call(OWNER,'list',",p_marketing=>'eligible'")['total'],0)
        self.sql("delete from public.woo_archive_customers where woo_id=2")
        self.assertEqual(self.call(OWNER,'detail',",p_id=>1")['marketing_status'],'unsubscribed')
        self.sql("insert into public.woo_archive_customers values(2,'Nome','Demo','demo2@example.invalid',0)")
        marketing(1,'consented','consent_record','2025-02-01','fixture-renew')
        marketing(1,'revoked','customer_request','2025-03-01','fixture-revoke')
        self.assertEqual(self.call(OWNER,'list',",p_marketing=>'eligible'")['total'],0)
        detail=self.call(OWNER,'detail',",p_id=>1")
        self.sql('set role authenticated; select * from public.woo_archive_marketing_events',False)
        for action,args in [('list',''),('detail',',p_id=>1'),('export',",p_purpose=>'verifica_archivio'")]:
            for user in (MARCO, CLIENT):
                self.call(user,action,args,ok=False)
            self.call(None,action,args,role='anon',ok=False)
        self.call(OWNER,'list',role='authenticated',ok=False)
        self.sql(f"insert into public.woo_archive_page_admins(user_id,approval_ref) values ('{MARCO}','TEST')")
        self.assertEqual(self.call(MARCO,'detail',',p_id=>1'),detail)
        self.assertEqual(self.sql("select count(*) from public.woo_archive_audit where action='grant'"),'2')
        self.call(MARCO,'export',ok=False)
        export=self.call(MARCO,'export',",'','without',p_purpose=>'verifica_archivio'")
        self.assertEqual(len(export['rows']),26)
        self.assertEqual(self.call(MARCO,'export',",p_query=>'nessun risultato',p_purpose=>'verifica_archivio'")['rows'],[])
        self.assertEqual(self.sql(f"select quantity from public.woo_archive_audit where action='export' and quantity>0 and actor='{MARCO}'"),'26')
        self.sql(f"delete from public.woo_archive_page_admins where user_id='{MARCO}'")
        self.call(MARCO,'list',ok=False)
        # Percorso Admin globale, separato dal grant limitato alla pagina.
        self.sql(f"insert into public.user_roles values ('{MARCO}','admin')")
        for action,args in [('list',''),('detail',',p_id=>1'),
                            ('export',",p_purpose=>'verifica_archivio'")]:
            self.call(MARCO,action,args,ok=False)
        self.sql(f"delete from public.user_roles where user_id='{MARCO}' and role='admin'")
        self.assertEqual(self.sql(f"select role from public.user_roles where user_id='{MARCO}'"),'editor')
        self.call(MARCO,'export',",p_purpose=>'verifica_archivio'",ok=False)

        # Un ripristino sintetico misura il metodo, non certifica i backup del provider.
        dump=self.folder/'fixture.dump'
        subprocess.run(['pg_dump','-Fc','-f',dump],env=self.env,check=True)
        self.sql('create database archive_restore template template0')
        subprocess.run(['pg_restore','--exit-on-error','-d','archive_restore',dump],env=self.env,check=True)
        proof="""select count(*), sum(purchases) from public.woo_archive_customers;
                 select count(*) from public.woo_archive_audit;
                 select bool_and(relrowsecurity) from pg_class where relnamespace='public'::regnamespace and starts_with(relname,'woo_archive_')
                       and relkind='r';
                 select has_table_privilege('authenticated','public.woo_archive_customers','select');
                 select has_function_privilege('anon',
                    'public.woo_archive_read(uuid,text,text,text,integer,bigint,text,text)','execute');"""
        restored=subprocess.run(['psql','-XAtq','-d','archive_restore','-v','ON_ERROR_STOP=1'],
                                input=proof,text=True,env=self.env,capture_output=True,check=True)
        self.assertEqual(restored.stdout.strip(),self.sql(proof))
        self.assertEqual(restored.stdout.strip().splitlines()[-3:],['t','f','f'])
        self.sql('set role authenticated; select * from public.woo_archive_customers',False)
        self.sql('set role authenticated; delete from public.woo_archive_audit',False)
        self.sql("""create function public.woo_archive_fail() returns trigger language plpgsql as
                   $$begin raise exception 'audit offline'; end$$;
                   create trigger fail before insert on public.woo_archive_audit for each row execute function public.woo_archive_fail()""")
        self.addCleanup(self.sql,'drop function if exists public.woo_archive_fail() cascade')
        self.call(OWNER,'export',",p_purpose=>'verifica_archivio'",ok=False)
        self.sql('drop function public.woo_archive_fail() cascade')
        self.sql(f"delete from public.woo_archive_page_admins where user_id='{OWNER}'")
        self.call(OWNER,'list',ok=False)
        self.assertNotIn('SECRET_FIXTURE',self.sql('select jsonb_agg(to_jsonb(c)) from public.woo_archive_customers c'))


    def test_named_grant_runbook(self):
        folder = ROOT/'docs/migration/admin-clienti-operativo'
        def execute(name, staff=MARCO, apply=False):
            script = (folder/name).read_text().replace('owner_id uuid := null',f"owner_id uuid := '{OWNER}'")
            script = script.replace('staff_id uuid := null',f"staff_id uuid := '{staff}'").replace('approval text := null',"approval text := 'fixture'")
            if apply: script=script.replace('rollback;', 'commit;')
            return subprocess.run(['psql','-XAtq','-v','ON_ERROR_STOP=1'],input=script,text=True,env=self.env,capture_output=True)
        grant='grant-archivio.proposta.sql'
        self.assertNotEqual(execute(grant,CLIENT,True).returncode,0)
        self.assertEqual(execute(grant).returncode,0)
        self.assertEqual(self.sql("select count(*) from public.woo_archive_page_admins"), '0')
        for _ in range(2): self.assertEqual(execute(grant,apply=True).returncode,0)
        self.assertEqual(self.sql("select count(*) from public.woo_archive_page_admins"), '2')
        self.assertEqual(self.sql(f"select role from public.user_roles where user_id='{MARCO}'"),'editor')
        receipt=self.sql((folder/'verifica-rilascio.sql').read_text())
        self.assertEqual(receipt.splitlines()[-3:], ['t','t','t'])
        self.assertEqual(execute('revoca-grant.sql').returncode,0)
        self.assertEqual(self.sql("select count(*) from public.woo_archive_page_admins"), '2')
        self.assertEqual(execute('revoca-grant.sql',apply=True).returncode,0)
        self.assertEqual(self.sql("select count(*) from public.woo_archive_page_admins"), '0')

    def test_staff_alignment(self):
        script=ROOT/'docs/migration/admin-clienti-operativo/parita-admin.proposta.sql'
        self.sql(f"""

            update auth.users set email=id::text||'@example.invalid',email_confirmed_at=now();
            insert into public.user_roles values ('{OWNER}','editor');
            create table public.admin_catalog_capabilities(user_id uuid primary key, enabled boolean,
                capabilities text[], field_keys text[],approved_reference text,updated_at timestamptz);
            create table public.admin_draft_ai_field_opt_ins(actor uuid,field_key text);
            insert into public.admin_catalog_capabilities
              select id,true,array['edit','sync','drafts','images','categories','prices','publish','ai'],
                array(select 'fixture_'||n from generate_series(1,17)n),'fixture',now()
              from auth.users where id in ('{OWNER}','{MARCO}');
            update public.admin_catalog_capabilities set field_keys=field_keys||
                array['product_archive','product_formats','product_gallery','product_unpublish','tags'] where user_id='{MARCO}';
            insert into public.admin_draft_ai_field_opt_ins select '{MARCO}',unnest(array['seo_title','seo_description','tags']);
        """)
        baseline_sql=(script.parent/'verifica-identita.sql').read_text()
        for who in (OWNER,MARCO):
            baseline_sql=baseline_sql.replace('null::uuid',f"'{who}'::uuid",1)
        baseline=self.sql(baseline_sql)
        self.assertIn('Marco|t|t|8|22',baseline)
        self.assertIn('titolare|t|t|8|17',baseline)
        grant=(script.parent/'grant-archivio.proposta.sql').read_text()
        grant=grant.replace('owner_id uuid := null',f"owner_id uuid := '{OWNER}'").replace(
            'staff_id uuid := null',f"staff_id uuid := '{MARCO}'").replace(
            'approval text := null',"approval text := 'test'").replace('rollback;','commit;')
        self.sql(grant)
        self.assertEqual(self.sql(baseline_sql),baseline)
        def exercise(apply=False,email=None):
            values=dict(owner_id=OWNER,staff_id=MARCO,owner_email=OWNER+'@example.invalid',
                        staff_email=email or MARCO+'@example.invalid',approval_ref='fixture-private')
            if apply: values['apply_change']='on'
            args=['psql','-Xq']
            for key,val in values.items(): args.extend(['-v',key+'='+val])
            return subprocess.run(args+['-f',str(script)],env=self.env,capture_output=True).returncode
        self.assertNotEqual(exercise(True,'different@example.invalid'),0)
        self.assertEqual(exercise(),0)
        self.assertEqual(self.sql(f"select count(*) from public.user_roles where user_id='{MARCO}' and role='admin'"),'0')
        self.assertEqual(exercise(True),0)
        self.assertEqual(self.sql(f"select cardinality(field_keys) from public.admin_catalog_capabilities where user_id='{MARCO}'"),'17')
        self.assertEqual(self.sql(f"select count(*) from public.admin_draft_ai_field_opt_ins where actor='{MARCO}'"),'0')
        self.assertNotEqual(exercise(True),0)

if __name__=='__main__':
    unittest.main()
