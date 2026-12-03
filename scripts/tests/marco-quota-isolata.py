"""Exercise the proposed RPC in a private, disposable PostgreSQL fixture (no migration runner)."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from subprocess import check_output, run
from tempfile import TemporaryDirectory
from uuid import uuid4

bin_dir = Path(check_output(["pg_config", "--bindir"], text=True).strip())
migration = Path("drizzle/migrations/0028_marco_botanical_quota.sql").read_text()
parts = migration.split("--> statement-breakpoint")
actor, draft, session = (str(uuid4()) for _ in range(3))

with TemporaryDirectory(prefix="og-q-", dir="/tmp") as tmp:
    data = str(Path(tmp) / "pg")
    run([bin_dir / "initdb", "-D", data, "-U", "test_owner", "-A", "trust", "--no-locale"],
        stdout=-1, check=True)
    ctl = [bin_dir / "pg_ctl", "-D", data]
    run([*ctl, "-o", f"-k {tmp} -c listen_addresses='' -p 59001", "-l", tmp + "/log", "-w", "start"], check=True)

    def sql(statement):
        return check_output([bin_dir / "psql", "-XAtq", "-v", "ON_ERROR_STOP=1",
                             "-h", tmp, "-p", "59001", "-U", "test_owner", "-d", "postgres",
                             "-c", statement], text=True).strip()

    def reserve(op, who=actor, target=draft, key=None):
        return sql(f"select fixture.marco_editor_reserve('{key or uuid4()}','{who}','{target}',"
                   f"'{session}','{op}',1000,'fixture','hash')")

    def budget(settings):
        sql("update fixture.marco_editor_budget set " + settings)

    try:
        # Standalone fixtures only, in their own namespace. Exercise the RPC body verbatim.
        sql("""create schema fixture;
        create table fixture.marco_editor_budget(id bool primary key, day_calls int, month_calls int,
          day_tokens int, month_tokens int, product_generations int, session_rewrites int, output_tokens int,
          botanical_day_calls int, botanical_month_calls int, botanical_trial_actor uuid,
          botanical_trial_draft uuid, botanical_trial_until timestamptz);
        insert into fixture.marco_editor_budget values(true,0,0,100000,100000,20,20,2000,0,0,null,null,null);
        create table fixture.marco_editor_usage(request_id uuid primary key,actor uuid,target uuid,
          session_id uuid,operation text,reserved_tokens int,max_output int,requested_model text,
          botanical bool, reserved_at timestamptz default now(), sent bool default false,
          input_tokens int, output_tokens int, reasoning_tokens int,total_tokens int);
        create table fixture.marco_editor_drafts(id uuid, product_id uuid, created_by uuid,state text);
        create function fixture.reserve_confirmed_ai_request(uuid,uuid,text,text,text)
          returns bool language sql as 'select true';""")
        for routine in parts[2:]:
            sql(routine.replace("public.", "fixture."))
        sql(f"insert into fixture.marco_editor_drafts values('{draft}',null,'{actor}','ai')")
        assert reserve("botanical_sheet") == reserve("sheet") == "0"
        budget(f"botanical_day_calls=1, botanical_month_calls=1, botanical_trial_actor='{actor}',"
               f"botanical_trial_draft='{draft}', botanical_trial_until=now()+interval '5 minutes'")
        assert reserve("botanical_sheet", who=str(uuid4())) == "0"
        assert reserve("botanical_sheet", target=str(uuid4())) == "0"
        assert reserve("botanical_rewrite") == reserve("sheet") == reserve("rewrite") == "0"
        budget("botanical_trial_until=now()-interval '1 second'")
        assert reserve("botanical_sheet") == "0"
        budget("botanical_trial_until=now()+interval '5 minutes'")
        with ThreadPoolExecutor(max_workers=8) as pool:
            outcomes = list(pool.map(lambda _: reserve("botanical_sheet"), range(8)))
        assert sorted(outcomes) == ["0"] * 7 + ["2000"]
        assert sql("select botanical_day_calls+botanical_month_calls from fixture.marco_editor_budget") == "0"
        assert reserve("sheet") == reserve("botanical_sheet") == "0"
        key = sql("select request_id from fixture.marco_editor_usage")
        budget("day_calls=1, month_calls=1")
        assert reserve("rewrite",key=key) == "0" and reserve("rewrite") == "2000"
        assert reserve("sheet") == "0"
        budget("botanical_day_calls=4, botanical_month_calls=3, botanical_trial_actor=null,"
               "botanical_trial_until=null, botanical_trial_draft=null")
        assert reserve("botanical_rewrite", key=key) == "0"
        budget("day_tokens=6000")
        assert reserve("botanical_rewrite") == "0"
        budget("day_tokens=100000")
        assert reserve("botanical_rewrite") == reserve("botanical_sheet") == "2000"
        assert reserve("botanical_rewrite") == "0"
        assert sql("select fixture.marco_editor_summary()->'limits' ? 'botanical_trial_actor'") == "f"
        assert sql("select count(*) from fixture.marco_editor_usage") == "4"
        rollback = Path("docs/release/editor-botanico-marco/ROLLBACK-QUOTA-BOTANICA.sql").read_text()
        sql(rollback.replace("public.", "fixture."))
        assert reserve("sheet") == "0"
        assert sql("select count(*) from fixture.marco_editor_usage") == "4"
        budget("day_calls=4,month_calls=4")
        assert reserve("rewrite") == "0"  # the previous policy counts all four reservations
        print("PASS: owner, draft, expiration, closed defaults, concurrency 1/8, replay, independent caps, shared tokens, summary, rollback.")
    finally:
        run([*ctl, "-m", "fast", "-w", "stop"], check=True)
