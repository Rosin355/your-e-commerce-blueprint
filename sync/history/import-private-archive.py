"""Proietta la fonte Woo in memoria e trasferisce esclusivamente il lotto autorizzato via HTTPS."""
import argparse
import csv
import datetime
import hashlib
import http.client
import json
import os
import re
import sqlite3
import secrets
import stat
from pathlib import Path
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


def simulate(rows):
    with sqlite3.connect(':memory:') as db:
        db.execute('pragma temp_store=memory')
        db.execute('create table customers(id integer primary key, first text,last text,email text,orders integer)')
        db.executemany('insert into customers values (?,?,?,?,?)', rows)
        db.executemany('insert or ignore into customers values (?,?,?,?,?)', rows)
        if db.execute('select * from customers order by id').fetchall() != sorted(rows):
            raise ValueError('Simulazione divergente')


PROJECT_HOST = 'iekwvvihjwghosqdxrdi.supabase.co'
TRANSFER_PATH = '/functions/v1/woo-customer-archive/transfer'
FIELDS = ('woo_id','first_name','last_name','email','purchases')


def payload_for(rows):
    records = [dict(zip(FIELDS, row)) for row in sorted(rows)]
    data = json.dumps(records, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    if len(data) > 2097152:
        raise ValueError('Lotto troppo grande')
    return data


def prepare(folder, action, reference, payload):
    if not re.fullmatch(r'[A-Za-z0-9_-]{1,64}', reference or ''):
        raise ValueError('Riferimento opaco richiesto')
    location = folder.resolve()
    if any((parent/'.git').exists() for parent in (location, *location.parents)):
        raise ValueError('Area privata esterna al repository richiesta')
    folder.mkdir(mode=0o700)  # Fallisce se esiste già.
    token = secrets.token_hex(32)
    expires = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(minutes=30)
    config = dict(token_sha256=hashlib.sha256(token.encode()).hexdigest(),
                  payload_sha256=hashlib.sha256(payload).hexdigest(), payload_bytes=len(payload), operation=action,
                  reference=reference, expires_at=expires.isoformat())
    for name, value in [('ticket', token), ('cloud-secret.json', json.dumps(config))]:
        fd = os.open(folder/name, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
        with os.fdopen(fd, 'w') as output:
            output.write(value)


def probe_payload(ticket_file):
    config = json.loads(ticket_file.with_name('cloud-secret.json').read_text())
    size = config.get('payload_bytes')
    marker = b'"woo-archive-probe-v1"'
    if type(size) is not int or not len(marker) <= size <= 2097152:
        raise ValueError('Dimensione probe non valida')
    return marker.ljust(size)


def transfer(ticket_file, payload, operation):
    with os.fdopen(os.open(ticket_file, os.O_RDONLY | os.O_NOFOLLOW)) as ticket:
        info = os.fstat(ticket.fileno())
        if not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid() or info.st_mode & 0o077:
            raise ValueError('Permessi ticket non validi')
        token = ticket.read(65)
    if len(token) != 64 or any(ch not in '0123456789abcdef' for ch in token):
        raise ValueError('Ticket non valido')
    # HTTPSConnection verifica il certificato, non usa proxy ambientali e non segue redirect.
    conn = http.client.HTTPSConnection(PROJECT_HOST, timeout=60)
    try:
        conn.request('POST', TRANSFER_PATH + '/' + operation, body=payload,
                     headers={'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'})
        resp = conn.getresponse()
        if resp.status != 200:
            raise ValueError('Trasferimento non confermato')
        receipt = json.loads(resp.read(512))
        if not isinstance(receipt, dict):
            raise ValueError('Ricevuta non valida')
        if operation == 'probe':
            if receipt != {'outcome': 'reachable'}:
                raise ValueError('Probe fallito')
            return 'reachable'
        allowed = ['withdrawn'] if operation == 'rollback' else ['imported','reconciled']
        if receipt.get('outcome') not in allowed or receipt.get('customers') != (0 if operation == 'rollback' else 5450):
            raise ValueError('Ricevuta non valida')
        return receipt['outcome']
    finally:
        conn.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', nargs='?')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--probe', action='store_true')
    mode.add_argument('--apply', action='store_true')
    mode.add_argument('--simulate', action='store_true')
    mode.add_argument('--rollback-import', action='store_true', help='Ritira il solo primo lotto dopo revoca grant e GO al ripristino')
    mode.add_argument('--prepare-transfer', choices=['import','rollback'])
    parser.add_argument('--private-dir', type=Path)
    parser.add_argument('--reference')
    parser.add_argument('--ticket-file', type=Path)
    parser.add_argument('--expected-accounts', type=int, default=5453)
    parser.add_argument('--expected-customers', type=int, default=5450)
    parser.add_argument('--expected-purchases', type=int, default=952)
    parser.add_argument('--expected-buyers', type=int, default=857)
    args = parser.parse_args()
    if args.probe and args.ticket_file:
        print(transfer(args.ticket_file, probe_payload(args.ticket_file), 'probe'))
        return
    if not args.source or args.probe:
        raise ValueError('Sorgente o ticket assente')
    with open(args.source, encoding='utf-8-sig', newline='') as stream:
        rows, accounts = project(stream)
    count = sum(r[-1] for r in rows)
    buyers = sum(row[-1] > 0 for row in rows)
    if (accounts,len(rows),buyers,count) != (args.expected_accounts,args.expected_customers,args.expected_buyers,args.expected_purchases):
        raise ValueError('Censimento divergente')
    if args.simulate:
        simulate(rows)
    mode_name = 'simulazione RAM' if args.simulate else 'verifica'
    if args.apply or args.rollback_import or args.prepare_transfer:
        if (accounts, len(rows), buyers, count) != (5453, 5450, 857, 952):
            raise ValueError('Contratto produzione non valido')
        payload = payload_for(rows)
        if args.prepare_transfer and args.private_dir:
            prepare(args.private_dir, args.prepare_transfer, args.reference, payload)
            mode_name = 'preparazione locale'
        elif (args.apply or args.rollback_import) and args.ticket_file:
            mode_name = transfer(args.ticket_file, payload, 'rollback' if args.rollback_import else 'import')
        else:
            raise ValueError('Parametri trasferimento mancanti')
    print(f'Account {accounts}, clienti {len(rows)}, acquirenti {buyers}, acquisti {count}, modalità {mode_name}')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, csv.Error, http.client.HTTPException, sqlite3.Error, OverflowError):
        sys.exit('Verifica o import falliti. Nessun dettaglio personale nei log.')
