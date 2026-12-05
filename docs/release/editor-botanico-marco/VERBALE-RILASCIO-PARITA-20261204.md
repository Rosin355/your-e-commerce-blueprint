# Verbale rilascio parità Dalia Glory — 4 dicembre 2026

Stato: **PARTIAL** · `PENDING_CLIENT_ACCEPTANCE` · SAL 57,75%

## Versioni
- Candidato `5ccec7aa18b84e9f64ab6d04da03227de0b87462`, discendente diretto della base distribuita `e018ec5` (ahead 2, behind 0, verificato su GitHub).
- Import Lovable `a91ea42`: 39 file differenti copiati byte per byte; preservato il file locale `src/tailwind.config.lov.json`.
- Attivazione registrata come migrazione `0032_marco_parita_dalia_attiva` (commit `fce82ed`).

## Preflight
- RPC `admin_update_product_field` md5 `322b9784…` = atteso; 5 definizioni PDP conformi, `attributi_prodotto` assente.
- Marco `19f12250…`: solo Editor, email verificata, operatore policy V1, capability edit/sync/drafts/ai presenti; nessun altro operatore con chiavi PDP.
- Test offline 79/79 PASS, `deno check` product-admin-api e product-admin-ai PASS, build PASS.

## Rilascio
- Deploy solo `product-admin-api`, sorgente SHA-256 `99beb8e9…e2b2d5`; token invalido → 401. `product-admin-ai` NON distribuita (i moduli condivisi modificati nel repository non sono attivi in quella funzione finché non verrà ridistribuita).
- Capability `supportsMarcoPdpFields: true` presente nel codice distribuito; non verificata via endpoint per assenza di sessione autenticata (401).
- Publish frontend richiesto; bundle precedente `index-CElgBUEj.js`.

## ATTIVA-PARITA.sql
Eseguito una volta, senza `\set`/BEGIN/COMMIT (transazione gestita dallo strumento). Unica variazione: l'identità è letta da `auth.users` per UUID verificato, senza salvare l'email nel repository. Esito:
- RPC md5 dopo = `65dbc32660d11383fff955705f3184e2` (atteso).
- 6/6 definizioni visibili ed editabili; aggiunti a Marco i 6 field key PDP; capability, ruoli e grant del titolare invariati.
- Bozze 6, versioni 17, registro AI 4, policy V1 non sospesa: invariati.

## Yucca gloriosa
Prodotto `9de76892…`, GID `gid://shopify/Product/16064564724052` conservato; nessun valore delle sei sezioni scritto. Collaudo Admin in browser e sessione Marco: NON eseguiti.

## Zero scritture
Zero chiamate AI, zero scritture Shopify, Dalia Glory non modificata.

## Rollback
Frontend: ripubblicare `e018ec5`. Edge: ridistribuire `product-admin-api` da `e018ec5`. Grant/RPC: `ROLLBACK-PARITA.sql` (UUID verificato), che non cancella i dati editoriali.
