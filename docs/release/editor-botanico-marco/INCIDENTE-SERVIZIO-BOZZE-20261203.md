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
