# Banco Gemini C · Modalità EXPLICIT_RISK_ACCEPTANCE · 3 dicembre 2026

**MODIFICA OFFLINE · ZERO GEMINI · GENERAZIONE NON ANCORA AUTORIZZATA · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

Base: banco originale verificato (SHA-256 `65f8a8ca…1d0437`, ramo `codex/banco-gemini-c-verifica-20261203`, commit `3ad87d6`).
Nuovo pacchetto: `docs/release/editor-botanico-marco/BANCO-GEMINI-C-RISK-20261203.tar.gz`, SHA-256 `ffd9e397f86fe0a053f2367aa92a2e328c313581f5a7548347be48ec411a72d3` (stessi 57 file dell'originale, senza dipendenze, credenziali o authorization.json).

## Modifica (solo `locks.ts`, `bench.ts` riga di verifica, `bench.test.ts`)

- Modalità predefinita invariata: `verifyAuthorization` richiede ancora massimale verificato ≤ massimo approvato con evidenza; rifiuta ora anche documenti con campo `mode`.
- Nuova modalità `EXPLICIT_RISK_ACCEPTANCE` (`verifyRiskAcceptance`), accettata solo se: consenso scritto del titolare, singola chiamata, run/hash/scadenza, `approvedReferenceBudgetCredits` (0,03) con `budgetIsBinding: false`, `planningEstimateCredits` = 0,024931, `monetaryCeilingVerified: false`, `verifiedBillingUpperCredits: null`, `costMayExceedBudgetAcknowledged: true`. Qualsiasi stima nel campo verificato è respinta.
- Invariati byte per byte: `core.ts`, `transport.ts`, 21 sorgenti congelati, request canonica `c6314b36…034fa6457` (file `request.json` SHA-256 `9f34606c…5802f`). Modello `google/gemini-3-flash-preview`, prompt C, 28 fatti, 5 fonti, 20 sezioni, temperatura 0,2, max 2.000 token.
- Invariati: lock persistente `wx` in `/mnt/documents/.lovable/marco-c-bench/`, un solo POST al gateway, `maxRetries: 0`, egress limitato al gateway; nessun client database/Auth/Shopify.

## Prove offline

7 test / 45 asserzioni PASS (nuovo test: modalità valida solo con consenso esplicito, 11 varianti invalide respinte, percorso originale immutato). Typecheck PASS. `bun bench.ts` ai_calls 0; `--run-once` senza file → `NO_EXPLICIT_AUTHORIZATION`. Nessun lock creato.

## Rischio economico

Budget di riferimento 0,03 crediti **non vincolante**; stima 0,024931 crediti; costo massimo **non verificato**. Il costo effettivo può superare il budget; accettato dal titolare solo per un singolo test.

## Rollback

Usare il pacchetto originale `BANCO-GEMINI-C-20261203.tar.gz` (SHA-256 `65f8a8ca…1d0437`) o eliminare il ramo dedicato. Nessuna risorsa applicativa coinvolta.
