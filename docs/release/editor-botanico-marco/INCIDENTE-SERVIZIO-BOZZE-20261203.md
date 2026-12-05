# Incidente «Servizio bozze non disponibile» — 2026-12-03

Stato: PENDING_CLIENT_ACCEPTANCE · SAL 57,75%. Diagnosi solo in lettura; nessuna modifica a codice, DB, permessi, segreti; nessun deploy/Publish/Shopify; nessuna chiamata Gemini.

## Evidenze
- `product-admin-ai`: due POST HTTP 503 alle 19:03:28 e 19:03:42 UTC; richieste precedenti 200. Funzione disponibile, autenticazione accettata (nessun 401/403).
- Log Postgres negli stessi istanti: `new row for relation "marco_editor_usage" violates check constraint "marco_editor_pilot_yucca_owner_only"`.
- Il vincolo ammette solo `actor = titolare`, `target = 42ff1821-…` (vecchia bozza Yucca), `operation = 'sheet'`. La nuova bozza `bce01e5a-…` è esclusa.
- L'errore viene tradotto da `dataOf()` (marco-workspace.ts) nel messaggio 503 `MARCO_STORAGE`.
- AI Gateway: 0 richieste dalle 18:00 UTC. Nessun invio a Gemini.

## Integrità
- Bozza `bce01e5a-…`: titolare, nessun prodotto collegato, revisione 1, 1 versione, ultima modifica 18:55:47 UTC.
- Prenotazioni in `marco_editor_usage` per la bozza: 0 (inserimento annullato dalla transazione).
- Quota nominativa: botanica 1/1, generici 0/0, output 2.000, scadenza 2026-12-03 20:00:29 UTC (non riaperta né prorogata).

## Causa
Contratto DB: vincolo pilota legato alla vecchia bozza, non a quella autorizzata per il collaudo C.

## Intervento minimo proposto (non eseguito, richiede autorizzazione)
Una migrazione che sostituisce solo il vincolo `marco_editor_pilot_yucca_owner_only` ammettendo `target = bce01e5a-bb39-4da9-b378-7df25f49ad63` (stesso titolare, `operation='sheet'`). Rollback: ripristino della definizione originale.

## Aggiornamento 19:08 UTC — correzione preparata
- Origine POST: unico percorso nel codice è il pulsante «Genera scheda completa con AI» (`MarcoBotanicalEditor.tsx`, onClick → `generate()`); nessun useEffect, retry o invio al caricamento; `invokeWithAdminSession` fa una sola chiamata; guard `running` blocca doppi invii concorrenti. I due POST sono quindi due attivazioni esplicite del pulsante (o equivalenti dal browser); l'autore del clic non è verificabile dai log. Nessuna correzione frontend necessaria.
- Quota nominativa chiusa alle ~19:08 UTC (botanica 0/0, scadenza `-infinity`), nessuna prenotazione; generici 0/0; prompt C invariato.
- Migrazione preparata, NON applicata: `correzione-incidente-20261203/up.sql`; rollback `rollback.sql`. `NOT VALID` evita di ricontrollare righe storiche (la tabella ne ha 1 sulla vecchia bozza).
- Per il collaudo servono due autorizzazioni separate: applicare la migrazione e riaprire una quota nominativa.

## Aggiornamento 19:10 UTC — CONSTRAINT_UPDATED
- Preflight: vincolo attivo identico alla definizione documentata (bozza 42ff1821…, validato).
- Applicata una sola migrazione transazionale `drizzle/migrations/0029_marco_pilot_constraint_bce01e5a.sql`, SQL identico a `up.sql` del commit 7d7f076.
- Dopo: vincolo su titolare + bozza bce01e5a… + `sheet`, `NOT VALID`; prenotazione storica della vecchia bozza preservata (1); nuova bozza revisione 1, 0 prenotazioni; quote botaniche 0/0, generici 0/0; secret MARCO_EDITOR_PROMPT presente e non modificato; Gateway 0 richieste dalle 18:00.
- Nessun altro vincolo/funzione/codice riferisce la vecchia bozza.
- Rollback: `correzione-incidente-20261203/rollback.sql` (da applicare come nuova migrazione).

## Aggiornamento 19:11 UTC — QUOTA_READY_NO_SEND
- Preflight: 30 migrazioni registrate, vincolo 0029 attivo (NOT VALID) sulla bozza bce01e5a…; bozza del titolare, senza prodotto, revisione 1, 0 prenotazioni; limite 1 per bozza, output 2.000; quote 0/0.
- Quota botanica 1/1 aperta per titolare 7c7cf913… e bozza bce01e5a…, scadenza 2026-12-03 20:11:25 UTC. Generici 0/0. Chiusura automatica alla prima prenotazione (marco_editor_reserve).
- MARCO_EDITOR_PROMPT: presente, valore non leggibile dall'agente; non modificato.
- Nessuna generazione inviata.
