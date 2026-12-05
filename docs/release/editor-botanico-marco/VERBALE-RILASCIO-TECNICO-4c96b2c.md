# Verbale rilascio tecnico AI Product Editor — 2026-12-03

Esito: **DEPLOY SUCCESS** (AI disabilitata). `PENDING_CLIENT_ACCEPTANCE` · SAL 57,75%. Collaudo editoriale NON completato.

- Baseline: frontend Publish 2026-11-30 16:31 UTC (sorgenti `d31c881`/`cf134f8`, asset `index-CfPBeTYW.js`); Edge precedente = sorgenti Git della release documentata (runtime non attestato).
- Corrispondenza candidato: 64 file (Edge `product-admin-ai`, tutti `_shared`, 2 file Admin) identici per blob SHA a GitHub `4c96b2c`; unica differenza `src/integrations/supabase/types.ts`, rigenerato automaticamente dalla 0028 (solo tipi). Delta frontend rispetto alla baseline: solo `MarcoBotanicalEditor.tsx`, `MarcoDraftsPage.tsx`, types; storefront/checkout/account invariati.
- Edge: deploy solo `product-admin-ai`, source_sha256 `3a30f478a837a72b1054e855c082e5d36340bf6ec7d2ec5d7b0511090ede334b`. Token non valido → 401 UNAUTHENTICATED.
- Frontend: Publish richiesto; `onlinegarden.it` serve `assets/index-BPno5nfS.js`; chunk `admin-operational-core-DVltNxWD.js` contiene il contratto `{ proposal } | { trialPreview }`, coerente con l'Edge.
- Config: `MARCO_EDITOR_PROMPT` non impostato → Prompt B. Quote generiche 0/0, botaniche 0/0, output 2.000, trial nullo.
- Dati: bozze 3, versioni 5, prenotazioni 1 invariate. Nessuna chiamata Gemini.
- Non verificato: accesso Admin con sessione reale titolare/Marco e apertura bozze nel browser autenticato.
- Rollback: frontend `d31c881` (Publish `afd71f4`); Edge ridistribuendo `product-admin-ai` da `cf134f8`; SQL `ROLLBACK-QUOTA-BOTANICA.sql`. Nessun Restore.
