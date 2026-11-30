"""Run on a fresh, disposable Unix-socket PostgreSQL cluster, database marco_editor_test."""
from concurrent.futures import ThreadPoolExecutor
import os
import re
from pathlib import Path
import subprocess
import uuid

assert re.fullmatch(r"marco_editor_test(?:_[0-9]+)?",os.environ["PGDATABASE"]) and os.environ["PGHOST"].startswith("/")
def sql(statement, ok=True):
    p = subprocess.run(["psql", "-XAtq", "-v", "ON_ERROR_STOP=1"], input=statement, text=True, capture_output=True)
    if (p.returncode == 0) != ok:
        raise RuntimeError(p.stderr)
    return p.stdout.strip()

actor, session, target = (str(uuid.uuid4()) for _ in range(3))
assert sql("select to_regclass('public.products') is null;") == 't'
for role in ['anon','authenticated','service_role']:
    if sql(f"select 1 from pg_roles where rolname='{role}';") != '1':
        sql("create role " + role + (" bypassrls" if role == "service_role" else "") + ";")
sql("create table public.products(id uuid primary key);")
# Minimal synthetic catalog tables, with the actual installed authorization and rate-limit function.
sql("""create table admin_catalog_capabilities(user_id uuid, enabled boolean, capabilities text[], field_keys text[]);
create table user_roles(user_id uuid, role text);
create table product_field_definitions(key text, visible boolean, editable boolean, ai_allowed boolean, manual_only boolean, field_group text);
create table admin_confirmed_ai_requests(actor uuid, request_key uuid, field_key text, context_hash text, created_at timestamptz default now(), primary key(actor,request_key));
create table product_ai_generation_reservations(actor uuid, reserved_at timestamptz);
grant select on admin_catalog_capabilities,user_roles,product_field_definitions,product_ai_generation_reservations,products to service_role;
grant select,insert on admin_confirmed_ai_requests to service_role;""")
migration = Path("drizzle/migrations/0017_admin_ai_confirmed_context.sql").read_text()
first = migration.index("CREATE FUNCTION public.reserve_confirmed_ai_request(")
last = migration.index("-- Preserve the original reservation", first)
sql(migration[first:last])
sql(Path("drizzle/migrations/0026_marco_editor_workspace_budget.sql").read_text())
def reserve(op="sheet", ident=None, key=None):
    return sql(f"select marco_editor_reserve('{key or uuid.uuid4()}','{actor}','{ident or target}','{session}','{op}',1000,'synthetic',null);")
assert reserve() == "0"
sql("update marco_editor_budget set day_calls=1, month_calls=100;")
with ThreadPoolExecutor(max_workers=10) as pool:
    results = list(pool.map(lambda _:reserve(), range(10)))
assert results.count("2000")==1 and results.count("0")==9
assert sql("select count(*) from marco_editor_usage;") == "1"
sql("update marco_editor_budget set day_calls=40,month_calls=1;")
assert reserve() == "0"
sql("update marco_editor_budget set month_calls=40,product_generations=1,session_rewrites=1;")
assert reserve() == "0" and reserve("rewrite") == "2000" and reserve("rewrite",str(uuid.uuid4())) == "0"
sql("update marco_editor_budget set day_tokens=6001;")
assert reserve(ident=str(uuid.uuid4())) == "0"
sql("update marco_editor_budget set day_tokens=90000,month_tokens=6001;")
assert reserve(ident=str(uuid.uuid4())) == "0"
assert sql("select marco_editor_summary()->'usage'->>'input_tokens';") == ""
assert sql("select marco_editor_summary()->>'remainingMonthTokens';") == "1"
sql("set role authenticated; select * from marco_editor_usage;", False)
sql("set role anon; select marco_editor_summary();",False)
sql("set role authenticated; select * from marco_editor_drafts;",False)
sql(f"insert into products values ('{target}');")
def save(version, doc, original, ok=True):
    return sql(f"select marco_editor_save('{target}','{target}','{actor}',{version},'{doc}','review','{original}');",ok)
assert save(0,'{"x":"prima"}',"originale")=="1"
assert save(0,'{"x":"prima"}',"originale")=="1"
save(0,'{"x":"diversa"}',"originale",False)
assert save(1,'{"x":"seconda"}',"non sostituire")=="2"
assert sql("select original_description from marco_editor_drafts;")=="originale"
assert sql("select document->>'x' from marco_editor_versions order by revision;")=="prima\nseconda"
sql(f"select marco_editor_save('{target}',null,'{actor}',2,'{{}}','review','');",False)
assert sql("select count(*) from products;")=="1"
# Verify the real grant RPC and both reservations commit or roll back together.
meter_actor = str(uuid.uuid4())
usage_key = str(uuid.uuid4())
meter_cmd = f"set role service_role; select marco_editor_reserve('{usage_key}','{meter_actor}','{uuid.uuid4()}','{session}','sheet',1000,'synthetic','{'a'*64}');"
sql("update marco_editor_budget set month_tokens=90000;")
sql(meter_cmd, False)
assert sql(f"select count(*) from marco_editor_usage where request_id='{usage_key}';") == "0"
sql(f"""insert into user_roles values ('{meter_actor}','editor');
insert into admin_catalog_capabilities values ('{meter_actor}',true,array['ai','edit'],array['description']);
insert into product_field_definitions values('description',true,true,true,false,'content');""")
assert sql(meter_cmd) == "2000"
assert sql(meter_cmd) == "0"
assert sql(f"select count(*) from admin_confirmed_ai_requests where request_key='{usage_key}';") == "1"
print("PASS · default chiuso, concorrenza 1/10, giorno/mese chiamate e token, prodotto, sessione, dashboard, ACL, replay, conflitto, storico, identità e grant AI della migrazione 0017")
