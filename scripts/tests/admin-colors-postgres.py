"""Isolated test only. Input files are read-only exports of both RPCs and the pending-sync trigger function."""
import hashlib
import os
import re
import subprocess as sp
import sys
import tempfile
from pathlib import Path

release = Path('docs/release/og-todo-01')
apply = (release / 'colori-apply.sql').read_text()
undo = (release / 'colori-rollback.sql').read_text()
write, sync, trigger = [Path(p).read_text() for p in sys.argv[1:]]
md5 = lambda s: hashlib.md5(s.encode()).hexdigest()
sha = lambda s: hashlib.sha256(s.encode()).hexdigest()
owner, editor, stranger = [f'10000000-0000-4000-8000-00000000000{i}' for i in range(1,4)]
product = '20000000-0000-4000-8000-000000000001'
before = write.split('$function$')[1]
assert md5(before) == 'e128c5e43154ee9bcad2438f74452ece'
assert md5(sync.split('$function$')[1]) == 'f42013804f8bc26dc2d2046ed973701b'
after = before
for anchor, patch in re.findall(r', \$anchor\$(.*?)\$anchor\$, \$patch\$(.*?)\$patch\$', apply, re.S):
    assert after.count(anchor) == 1
    after = after.replace(anchor, patch + anchor)
assert md5(after) == '45acd2b6a1dbe4f410959b0cf5a672cb'
# Validate real hashes first. Substitute only identities and resulting test hashes.
owner_id = re.search(r"c.user_id='([0-9a-f-]{36})'", before)[1]
editor_digest = re.search(r"editor_pin constant text := '([a-f0-9]{64})'", apply)[1]
def fixture(text):
    return text.replace(owner_id,owner).replace(sha(owner_id),sha(owner)).replace(editor_digest,sha(editor))
def script(text):
    return fixture(text).replace(md5(before),md5(fixture(before))).replace(md5(after),md5(fixture(after)))

env = {k:v for k,v in os.environ.items() if not k.startswith('PG')}
with tempfile.TemporaryDirectory(prefix='ogpg-',dir='/private/tmp' if Path('/private/tmp').is_dir() else '/tmp') as tmp:
    data = tmp + '/db'
    sp.run(['initdb','--no-sync','--no-locale','--encoding=UTF8','-D',data,'-U','fixture'],env=env,check=True,stdout=sp.DEVNULL)
    ctl = ['pg_ctl','-D',data,'-w']
    sp.run(ctl+['-o',f"-h '' -k {tmp} -p 59843",'-l',tmp+'/postgres.log','start'],env=env,check=True)
    cli = ['psql','-X','-qAt','-v','ON_ERROR_STOP=1','-h',tmp,'-p','59843','-U','fixture','postgres']
    def run(sql,fail=False):
        result = sp.run(cli,input=sql,text=True,capture_output=True,env=env)
        if bool(result.returncode)!=fail:
            raise RuntimeError(result.stderr[:1200])
        return result.stdout.strip()
    def save(who,key,value,version,req,prod=product):
        return f"""SELECT admin_update_product_field('{who}','update_field','{prod}','{key}',
          to_jsonb('{value}'::text),{version},'{req}','{req}') ->> 'code';"""
    try:
        run(Path('scripts/tests/admin-colors-fixture.sql').read_text()+fixture(write)+';'+sync+';'+trigger+';')
        run("CREATE TRIGGER trg_pcv_mark_pending_shopify_sync BEFORE INSERT OR UPDATE OF value_text, value_number, value_json ON public.product_current_values FOR EACH ROW EXECUTE FUNCTION mark_admin_field_pending_shopify_sync();")
        run("UPDATE admin_catalog_capabilities SET enabled=false WHERE user_id='"+editor+"';")
        run(script(apply),True)
        assert run("SELECT count(*) FROM admin_catalog_capabilities WHERE cardinality(field_keys)<>2;")=='0'
        run("UPDATE admin_catalog_capabilities SET enabled=true;")
        run(script(apply))
        run(script(apply),True)
        assert run("SELECT string_agg(cardinality(field_keys)::text,',' ORDER BY user_id) FROM admin_catalog_capabilities;")=='4,4,2'
        def bodyhash():
            return run("SELECT md5(prosrc) FROM pg_proc WHERE proname='admin_update_product_field';")
        assert bodyhash() == md5(fixture(after))
        flower, leaf = 'colore_fiore','colore_foglia'
        assert run(save(stranger,flower,'Rosa',0,'no-access'))=='FORBIDDEN'
        assert run(save(editor,flower,'Rosa',0,'no-variant',product[:-1]+'2'))=='FIELD_NOT_EDITABLE'
        for v in ['Rosa, Bianco','Bianco, Bianco','Rosa, Nero','rosso porpora','','verde']:
            assert run(save(editor,flower,v,0,'invalid-value'))=='VALIDATION_ERROR'
        assert run(save(editor,flower,'Bianco, Rosa',1,'bad-version'))=='VERSION_CONFLICT'
        initial = save(editor,flower,'Bianco, Rosa',0,'editor-first')
        assert run(initial)=='APPLIED' and run(initial)=='APPLIED'
        assert run(save(owner,leaf,'Verde',0,'owner-first'))=='APPLIED'
        assert run("SELECT count(*) FROM product_current_values WHERE version=1 AND publish_state='pending_publish' AND NOT is_locked AND protected_on_reimport AND value_origin='manual' AND review_status='approved';")=='2'
        assert run(save(owner,flower,'Crema',1,'owner-change'))=='APPLIED'
        assert run("SELECT value_text FROM product_current_values WHERE field_key='colore_fiore';")=='Crema'
        assert run(save(editor,flower,'Rosa',1,'editor-stale'))=='VERSION_CONFLICT'
        # Two independent sessions contend on the same row and version.
        sessions = [sp.Popen(cli,stdin=sp.PIPE,stdout=sp.PIPE,stderr=sp.PIPE,text=True,env=env) for _ in range(2)]
        for i,p in enumerate(sessions):
            p.stdin.write("BEGIN;"+save([owner,editor][i],leaf,['Verde, Argento','Argento'][i],1,'concurrent-'+str(i))+"SELECT pg_sleep(0.2);COMMIT;\n")
            p.stdin.close()
        assert sorted(p.stdout.read().strip() for p in sessions)==['APPLIED','VERSION_CONFLICT']
        assert all(p.wait()==0 for p in sessions)
        assert run("SELECT count(*) FROM product_field_history;")=='4'
        def receipt(key,success,req):
            args = "true,to_jsonb('Crema'::text)" if success else "false,null,'SYNC_VERIFY_FAILED','fixture'"
            return run(f"SELECT admin_complete_product_field_sync('{editor}','{product}','{key}',2,'{req}','{req}',{args})->>'code';")
        assert receipt(flower,True,'receipt-1')=='SYNCED'
        assert receipt(leaf,False,'receipt-2')=='SYNC_VERIFY_FAILED'
        assert run("SELECT string_agg(publish_state,',' ORDER BY field_key) FROM product_current_values;")=='published,failed'
        run("UPDATE product_current_values SET is_locked=true WHERE field_key='colore_foglia'; UPDATE product_current_values SET value_text='rosso porpora' WHERE field_key='colore_fiore';")
        assert run(save(owner,leaf,'Verde',2,'locked-value'))=='FIELD_NOT_EDITABLE'
        assert run(save(editor,flower,'Rosso',2,'legacy-value'))=='FIELD_NOT_EDITABLE'
        run("UPDATE admin_catalog_capabilities SET field_keys=array_append(field_keys,'extra');")
        run(script(undo))
        assert bodyhash()==md5(fixture(before))
        assert run("SELECT count(*) FROM admin_catalog_capabilities WHERE field_keys=ARRAY['title','description','extra'];")=='3'
        assert run("SELECT count(*) FROM product_field_history;")=='6'
        assert run("SELECT count(*) FROM product_admin_command_log;")=='6'
        assert run("SELECT value_text FROM product_current_values WHERE field_key='colore_fiore';")=='rosso porpora'
        print('PASS PostgreSQL: pins, atomic grants, insert, edit, replay, locks, race, receipts, history, rollback')
    finally:
        sp.run(ctl+['stop','-m','fast'],env=env,check=True)
