# Import CSV dal portale Admin (solo titolare) — 2026-11-30

Stato: infrastruttura attiva, **0 clienti importati** (import avviabile solo dalla selezione file del titolare).

## Diff
- DB `drizzle/migrations/0025_woo_archive_owner_import.sql`: precondizione primo lotto in `woo_archive_transfer` = insieme grant esattamente uguale ai due grant nominativi esistenti (titolare Admin, Marco Editor) e zero eventi marketing (prima: nessun grant). Nuove RPC solo service_role: `woo_archive_owner_can_import` (UUID titolare + grant + ruolo admin), `woo_archive_owner_import` (delega a `woo_archive_transfer`, riferimento `titolare-ui`, audit invariato).
- Edge `woo-customer-archive`: `POST /owner-import` (JWT verificato su Auth, solo titolare, body ≤2 MiB, schema 5 campi, ID univoci, riconciliazione conteggi, 5450⇒857/952, lock per istanza + advisory lock DB, read-back `woo_archive_transfer_status`); azione `owner_access`. Source SHA-256 `38728c31735f0f913640f025eb3ffe7e95b0ad49331c8bc4be3fed3adf572e0c`.
- Frontend: blocco «Importa da CSV» in `/admin/clienti-storici`, visibile solo se `owner_access`=true; parsing in memoria (`src/adminv2/lib/wooArchiveCsv.ts`), anteprima solo aggregata, conferma titolare per entrambe le coorti, marketing `unknown`.

## Verifiche
- Edge 5/5 test Deno (incl. diniego non titolare 403 e rifiuto lotti non validi); parser CSV 3/3.
- Live: anonimo e token invalido 401 su entrambi i percorsi; OPTIONS 200.
- ACL: `authenticated`/`anon` senza EXECUTE sulle nuove RPC; Marco non ha ruolo admin ⇒ escluso. Grant 2, clienti 0.
- Idempotenza: payload canonico ordinato per woo_id ⇒ secondo invio identico = `reconciled`, nessun duplicato. Shopify e newsletter non invocati.

## Rollback
- Frontend: ripubblicare la revisione precedente (`ad986c6`).
- Edge: ridistribuire `woo-customer-archive` da `ad986c6`.
- DB: nuova migrazione che ripristina il corpo di `woo_archive_transfer` di 0024 e revoca/elimina le due RPC owner. Ritiro dati: revocare i grant, poi `rollback` del runbook.

## Publish
Live su https://onlinegarden.it/admin/clienti-storici (200): asset `index-CT1fRrjj.js`, chunk `CustomerArchivePage-DlkWL8WN.js` contiene il percorso owner-import. Accesso reale titolare/Marco con sessione non testato da questa esecuzione.
