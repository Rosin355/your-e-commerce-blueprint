"""Import Woo offline + transazione psql esplicita. Richiede un servizio libpq privato."""
import argparse
import csv
import hashlib
import io
import json
import sqlite3
import os
import subprocess
import sys

REQUIRED = {'ID', 'first_name', 'last_name', 'user_email', 'orders', 'roles'}


def project(stream):
    csv.field_size_limit(32 * 1024 * 1024)
    reader = csv.DictReader(stream)
    headers = reader.fieldnames or []
    if not REQUIRED.issubset(headers) or len(headers) != len(set(headers)):
        raise ValueError('Intestazione non valida')
    seen = set()
    data = []
    for row in reader:
        if None in row or None in row.values() or not row['roles'].strip():
            raise ValueError('Riga incompleta')
        wid = int(row['ID'])
        if not 0 < wid <= 9007199254740991 or wid in seen:
            raise ValueError('ID non valido o duplicato')
        seen.add(wid)
        if row['roles'] != 'customer':
            continue
        count = int(row['orders'])
        if not 0 <= count <= 2147483647 or any('\x00' in row[k] for k in ('first_name','last_name','user_email')):
            raise ValueError('Dato storico non valido')
        data.append((wid, row['first_name'], row['last_name'], row['user_email'], count))
    return data, len(seen)


def copy_value(value):
    return str(value).replace('\\', '\\\\').replace('\t', '\\t').replace('\r', '\\r').replace('\n', '\\n')


def snapshot_ref(rows):
    digest = hashlib.sha256()
    for row in sorted(rows):
        digest.update((json.dumps(row, ensure_ascii=False) + '\n').encode())
    return 'woo-v1-' + digest.hexdigest()


def simulate(rows):
    with sqlite3.connect(':memory:') as db:
        db.execute('pragma temp_store=memory')
        db.execute('create table customers(id integer primary key, first text,last text,email text,orders integer)')
        db.executemany('insert into customers values (?,?,?,?,?)', rows)
        db.executemany('insert or ignore into customers values (?,?,?,?,?)', rows)
        if db.execute('select * from customers order by id').fetchall() != sorted(rows):
            raise ValueError('Simulazione divergente')


def transaction(rows, rollback=False):
    buf = io.StringIO()
    buf.write("""begin;
select pg_advisory_xact_lock(527112026);
lock table woo_archive.customers in share row exclusive mode;
lock table woo_archive.marketing_events, woo_archive.page_admins in share mode;
create temp table incoming (like woo_archive.customers including constraints) on commit drop;
copy incoming (woo_id,first_name,last_name,email,purchases) from stdin;
""")
    for row in rows:
        buf.write('\t'.join(map(copy_value,row)) + '\n')
    buf.write("\\.\n")
    ref = snapshot_ref(rows)
    # Il digest contiene solo esadecimali generati in locale.
    condition = """exists(select * from woo_archive.customers except select * from incoming)
                   or exists(select * from incoming except select * from woo_archive.customers)"""
    if rollback:
        buf.write(f"""do $rollback$
        begin
          if {condition} or not exists(select from woo_archive.audit where action='import'
              and purpose='{ref}' and quantity=(select count(*) from incoming)
              and id>(select coalesce(max(id),0) from woo_archive.audit where action='erase' and purpose='{ref}'))
              or exists(select from woo_archive.marketing_events) or exists(select from woo_archive.page_admins) then
            raise exception 'Ripristino bloccato: verificare lotto, grant e prove marketing';
          end if;
          delete from woo_archive.customers c using incoming i where c.woo_id=i.woo_id;
          insert into woo_archive.audit(actor,action,quantity,purpose)
            select session_user,'erase',count(*),'{ref}' from incoming;
        end $rollback$;
        commit;
        """)
    else:
        buf.write(f"""do $import$
        begin
          if not exists(select from woo_archive.customers) then
            insert into woo_archive.customers select * from incoming;
            insert into woo_archive.audit(actor,action,quantity,purpose)
              select session_user,'import',count(*),'{ref}' from incoming;
          end if;
          if {condition} then raise exception 'Riconciliazione divergente'; end if;
        end $import$;
        commit;
        """)
    return buf.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--apply', action='store_true')
    mode.add_argument('--simulate', action='store_true')
    mode.add_argument('--rollback-import', action='store_true', help='Ritira il solo primo lotto dopo revoca grant e GO al ripristino')
    parser.add_argument('--expected-accounts', type=int, default=5453)
    parser.add_argument('--expected-customers', type=int, default=5450)
    parser.add_argument('--expected-purchases', type=int, default=952)
    parser.add_argument('--expected-buyers', type=int, default=857)
    args = parser.parse_args()
    with open(args.source, encoding='utf-8-sig', newline='') as stream:
        rows, accounts = project(stream)
    count = sum(r[-1] for r in rows)
    buyers = sum(row[-1] > 0 for row in rows)
    if (accounts,len(rows),buyers,count) != (args.expected_accounts,args.expected_customers,args.expected_buyers,args.expected_purchases):
        raise ValueError('Censimento divergente')
    if args.simulate:
        simulate(rows)
    if args.apply or args.rollback_import:
        if not os.environ.get('PGSERVICE'):
            raise ValueError('Servizio libpq privato richiesto')
        env = {**os.environ, 'PGSSLMODE':'verify-full', 'PGCLIENTENCODING':'UTF8'}
        result = subprocess.run(['psql','-X','-q','-v','ON_ERROR_STOP=1'],
                                input=transaction(rows, args.rollback_import).encode(),env=env,
                                stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        if result.returncode:
            raise ValueError('Transazione non confermata. Verificare il registro e ripetere lo snapshot.')
    mode_name = "ritiro" if args.rollback_import else "applica" if args.apply else "simulazione RAM" if args.simulate else "verifica"
    print(f'Account {accounts}, clienti {len(rows)}, acquirenti {buyers}, acquisti {count}, modalità {mode_name}')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, csv.Error, sqlite3.Error, OverflowError):
        sys.exit('Verifica o import falliti. Nessun dettaglio personale nei log.')
