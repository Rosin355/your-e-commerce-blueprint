# Registro rilascio Admin Marco ordinario · 4 dicembre 2026

**Esito: PARTIAL** · `PENDING_CLIENT_ACCEPTANCE` · SAL 57,75%

## Preflight
- Candidato `bc6d157224e77d66c9af26f43d8171bc678ffe69`, figlio diretto della baseline Lovable `1131981` (fix HTML PDP incluso). Import selettivo di 30 file byte-identici: commit `7506a93`.
- DB prima: 31 migrazioni (0030 applicata), vincolo `marco_editor_pilot_owner_only` presente, generici 0/0, botaniche 2/6 solo titolare fino al 31/12, output 2.000, per bozza 1; usage 3, bozze 6, versioni 17.
- Grant: titolare (admin+editor) e un secondo account solo Editor con capability `ai`,`edit` attive. Email/identità nominativa non scritte qui.

## Operazioni eseguite
1. `POLICY-V1.sql` (SHA-256 `afcc1eea…932448`) applicata una volta come `drizzle/migrations/0031_marco_ai_policy_v1.sql` (begin/commit gestiti dallo strumento). Dopo: `ai_policy_version=0`, `ai_suspended=false`, `ai_editor_id` e tariffe NULL; report consumi non eseguibile da anon/authenticated; usage 3, bozze 6, versioni 17 invariati.
2. Deploy solo `product-admin-ai`, sorgente SHA-256 `7ac48d3955ab1d094525c252d3e9ead3607746d0fc7ab6bc54445affb512bfdc`; token invalido → 401. `product-admin-api` non distribuita (resta `ee88114`).
3. Publish frontend richiesto dallo stesso commit.

## Test
- Build PASS, `deno check` PASS, Deno workspace 5/5, Node costi/botanica/trasferimento PASS.
- Test Postgres `marco-policy-ordinary.py` NON eseguito (cluster locale non avviabile nella sandbox).
- Collaudo Admin con sessioni reali di Marco e titolare NON eseguito: nessuna sessione disponibile all'agente.

## Economia e attivazione
- Nessuna tariffa EUR documentata registrata: la STIMA resta N/D; costo effettivo da Settings → Cloud & AI balance. Nessuna conversione crediti→euro.
- `ATTIVA-V1.sql` NON eseguito. Stato: `READY_FOR_AI_ACTIVATION` con un punto aperto: tariffa EUR del modello o accettazione scritta della copertura incompleta, più collaudo reale di Marco.

## Rollback
- Frontend: ripubblicare `1131981`. Edge: ridistribuire `product-admin-ai` da `4fdb977` (SHA `7c78a7a5…a145db`).
- DB: con versione 0 il comportamento resta il pilota; ripristino completo via nuova migrazione che ripristina il CHECK `marco_editor_pilot_owner_only` e la `marco_editor_reserve` di 0030.

Zero scritture Shopify, zero chiamate AI.
