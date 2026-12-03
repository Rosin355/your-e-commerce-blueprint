# Verbale migrazione 0028 — sblocco preliminare (2026-12-03)

Stato: **BLOCKED** (migrazione NON applicata). `PENDING_CLIENT_ACCEPTANCE` · SAL 57,75%.

1. **SHA-256 originale/copia: MATCH.** File letto via GitHub API (`Rosin355/your-e-commerce-blueprint@4c96b2c`, `drizzle/migrations/0028_marco_botanical_quota.sql`) = copia `import-4c96b2c/` = `8b625dae612756a027d05355dfb314f51492b5e23e3551d5eb8ffc59f45f9b37`; `cmp` identico.
2. **Prenotazione AI unica:** 2026-11-30 16:57:06 UTC, operazione `sheet`, inviata, esito `ok`, modello richiesto/riportato `google/gemini-3-flash-preview`, token 2084 in / 973 out / 3057 totali (riservati 13840). Successiva al rilascio 0026 (15:43 UTC) e alla ricevuta 0027 (16:18 UTC): corrisponde al test reale Yucca del 30/11. Target = bozza editoriale esistente.
3. **Impatto quota:** fuori dalla finestra mensile/giornaliera di dicembre, quindi non conta nei contatori attuali. Con 0028 resta nel pool legacy (`botanical=false`); quota botanica iniziale 0/0. Unico effetto: `product_generations=1` impedisce una nuova `sheet` sulla stessa bozza; un collaudo su bozza diversa non è toccato.
4. **Recupero DB:** backup giornaliero previsto dalla piattaforma (esistenza dichiarata, non osservata dall'agente); accessibilità solo da More → Database → Manage → Backups (non leggibile dall'agente); ripristino **mai verificato**; rollback SQL non distruttivo `ROLLBACK-QUOTA-BOTANICA.sql` presente.
5. **Blocco residuo:** conferma del titolare del timestamp UTC dell'ultimo backup nella pagina Backups (o accettazione esplicita del solo rollback SQL).

Nessuna migrazione, deploy, Publish, Gemini, Shopify; codice, quote e permessi invariati.

## Applicazione 0028 — 2026-12-03 — MIGRATION SUCCESS

Autorizzazione titolare: backup visibile 2026-12-03 05:31:05 UTC (ripristino non testato).
Preflight: baseline 0027 (28 voci storico), SHA copia `8b625dae…9f45f9b37` = GitHub 4c96b2c, rollback SQL presente.
Eseguito: una sola migrazione tramite strumento Lovable → `drizzle/migrations/0028_marco_botanical_quota.sql`, SHA identico all'originale; tipi rigenerati automaticamente.
Post: storico 29 voci; 6 colonne presenti (`marco_editor_usage.botanical` boolean; `botanical_day_calls`/`botanical_month_calls` integer = 0; `botanical_trial_actor`/`_draft` uuid e `_until` timestamptz = null); RPC `marco_editor_reserve` aggiornata; quote 0/0 generiche e botaniche; output 2.000 token; bozze 3, versioni 5, prenotazioni 1 (non botanica) preservate.
Nessun Restore, deploy, Publish, Gemini, Shopify, permessi o prodotti. Rilascio applicativo da autorizzare separatamente.
