# Verbale rilascio fix avvisi editoriali — 2026-12-04

Stato: PENDING_CLIENT_ACCEPTANCE — SAL 57,75%

- Candidato: `2a9483841dda1192cfb741b85bb274a7b9eebac5` (branch `codex/avvisi-editoriali-marco`), genitore `ebc1bd0` = base Lovable distribuita.
- Delta: 8 file (7 modificati, 1 nuovo `SourceWarningReview.tsx`), byte-identici al candidato; resto del repository identico. Commit import Lovable `4fdb977`.
- Nessuna migrazione o grant: le motivazioni vivono nel documento jsonb della bozza (`sourceWarningResolutions`), validate server-side (testo 1–500 caratteri, senza `<>`, solo avvisi esistenti, senza duplicati).
- Stato READY preservato solo se l'unica differenza rispetto alla revisione salvata sono le motivazioni; qualsiasi altra modifica riporta la bozza in revisione.

## Distribuito
- Edge `product-admin-ai` soltanto: source SHA-256 inviato `7c78a7a5fc70d2f152892311c0ce584756205dd33cf6a19b9fb92b2bdaa145db` (non attestazione binaria runtime). Token non valido → 401.
- Publish frontend richiesto da `4fdb977`. `product-admin-api` e altre funzioni NON distribuite.

## Versioni ripristinabili
- Frontend precedente: asset `index-BXGkLwF4.js` (sorgente `ebc1bd0`).
- Edge precedente: sorgente `ebc1bd0` (`marco-workspace.ts` SHA `9a3166dd…bceed`); rollback = ridistribuire `product-admin-ai` da `ebc1bd0`.

## Test
- Deno `marco-workspace.test.ts` 4/4 PASS offline (`--deny-net`): READY → motivazione → stato `ready`, riapertura con motivazione persistita, versione approvata immutata, motivazioni vuote/duplicate/inesistenti rifiutate, modifica di testo → non più READY.
- Node marco 14/14 PASS, `deno check` e build PASS.
- Browser Playwright "risoluzione motivata… avvisi indipendenti": SKIPPED nel sandbox (Chromium incompatibile, già noto).
- Collaudo reale con sessione titolare: NON eseguito (nessuna sessione disponibile all'agente). La Yucca Gloriosa (`276c1ac1…`, READY, rev 7) ha un solo avviso: la verifica "altro avviso resta visibile" è solo sintetica.

## Invarianti
- Yucca Gloriosa invariata (rev 7, ready, impronta md5 `ed85f83f…0296`, nessuna motivazione). Versioni 17, registro consumi 3 righe, budget invariato.
- Zero chiamate AI, zero scritture Shopify, nessuna modifica quote/permessi/migrazioni.
