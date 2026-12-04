"""Install candidate and verify reservations, rollback and reporting in a disposable local cluster."""
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from subprocess import check_output, run
from tempfile import TemporaryDirectory
from uuid import uuid4

bin_dir = Path(check_output(['pg_config', '--bindir'], text=True).strip())
owner = '7c7cf913-b565-4931-9bc9-7f9b82e2be92'
editor, other, target, session = [str(uuid4()) for _ in range(4)]
with TemporaryDirectory(dir='/tmp', prefix='og-policy-') as tmp:
    data = tmp + '/pg'
    run([bin_dir/'initdb', '-D', data, '-U', 'test_owner', '-A', 'trust', '--no-locale'], check=True, stdout=-1)
    ctl = [bin_dir/'pg_ctl', '-D', data]
    run([*ctl, '-o', f"-k {tmp} -c listen_addresses=''", '-l', tmp+'/server.log', '-w', 'start'], check=True)
    def sql(statement):
        return check_output([bin_dir/'psql', '-XAtq', '-v', 'ON_ERROR_STOP=1', '-h', tmp, '-U', 'test_owner', '-d', 'postgres'], input=statement, text=True).strip()
    def reserve(actor, op='botanical_sheet', key=None):
        return sql(f"set role service_role;select marco_editor_reserve('{key or uuid4()}','{actor}','{target}','{session}','{op}',1000,'fixture');")
    try:
        sql("""create role anon;create role authenticated;create role service_role bypassrls;
          create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);create table products(id uuid primary key);
          create table user_roles(user_id uuid,role text);create table admin_catalog_capabilities(user_id uuid,enabled bool,capabilities text[],field_keys text[]);
          grant select on user_roles,admin_catalog_capabilities to service_role;
          create function reserve_confirmed_ai_request(uuid,uuid,text,text,text) returns bool language sql as 'select true';""")
        for version in ['0026','0028']:
            sql(next(Path('drizzle/migrations').glob(version+'*.sql')).read_text())
        sql("alter table marco_editor_usage add constraint marco_editor_pilot_yucca_owner_only check(true);")
        sql(next(Path('drizzle/migrations').glob('0030*.sql')).read_text())
        for actor in [owner,editor,other]:
            sql(f"insert into auth.users values('{actor}','{actor}@example.invalid',now());insert into user_roles values('{actor}','editor');insert into admin_catalog_capabilities values('{actor}',true,array['edit','ai'],array['description']);")
        sql(f"update marco_editor_budget set day_calls=1, month_calls=1;")
        assert reserve(owner,'rewrite')=='2000'
        sql("update marco_editor_usage set outcome='ok',sent=true;")
        sql(Path('docs/release/admin-marco-ordinario/POLICY-V1.sql').read_text())
        assert reserve(editor)=='0'
        activation=Path('docs/release/admin-marco-ordinario/ATTIVA-V1.sql').read_text()
        sql(f"\\set marco_uuid {editor}\n\\set marco_email {editor}@example.invalid\n"+activation)
        sql(f"update marco_editor_budget set rate_model='fixture',input_eur_million=2,output_eur_million=5,day_calls=0,month_calls=0,day_tokens=0,month_tokens=0,product_generations=0,session_rewrites=0;")
        assert reserve(other)=='0'
        sql(f"insert into user_roles values('{editor}','admin');")
        assert reserve(editor)=='0'
        sql(f"delete from user_roles where user_id='{editor}' and role='admin';")
        for op in ['botanical_sheet','botanical_rewrite','catalog_field','rewrite']*2:
            key=str(uuid4())
            assert reserve(editor,op,key)=='2000'
            assert reserve(editor,op,key)=='0'
            sql("update marco_editor_usage set outcome='ok',reserved_at=now()-interval '2 minutes' where not sent;")
            assert reserve(editor,op,key)=='0'
        with ThreadPoolExecutor(8) as pool:
            outcomes=list(pool.map(lambda _:reserve(editor),range(8)))
        assert sorted(outcomes)==['0']*7+['2000']
        assert reserve(owner,'rewrite')=='2000'
        sql("update marco_editor_usage set outcome='ok', sent=true, input_tokens=1000,output_tokens=2000 where policy_version=1;")
        sql("update marco_editor_budget set ai_suspended=true;")
        assert reserve(owner)==reserve(editor)== '0'
        sql(f"update marco_editor_budget set ai_suspended=false; update admin_catalog_capabilities set enabled=false where user_id='{editor}';")
        assert reserve(editor)=='0'
        sql("update marco_editor_usage set reserved_at=now();")
        report=json.loads(sql("set role service_role;select marco_ai_cost_report((now() at time zone 'UTC')::date,now(),0);"))
        assert report['month']['unknown']==1 and abs(report['month']['known_eur']-.12)<1e-8
        assert report['month']['calls']==11 and len(report['rows'])==11
        assert sql("select has_function_privilege('authenticated','marco_ai_cost_report(date,timestamptz,integer)','execute');")=='f'
        sql("update marco_editor_budget set ai_policy_version=0;")
        assert reserve(editor)==reserve(owner,'rewrite')=='0'
        assert sql("select count(*) from marco_editor_usage;")=='11'
        print('PASS: pilot, ordinary, both actors, forbidden role/grant, caps, replay, concurrency 1/8, suspension, estimates, history and rollback')
    finally:
        run([*ctl,'-m','fast','-w','stop'],check=True)
