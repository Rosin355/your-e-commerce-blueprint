# Verbale migrazione 0028 — sblocco preliminare (2026-12-03)

Stato: **BLOCKED** (migrazione NON applicata). `PENDING_CLIENT_ACCEPTANCE` · SAL 57,75%.

1. **SHA-256 originale/copia: MATCH.** File letto via GitHub API (`Rosin355/your-e-commerce-blueprint@4c96b2c`, `drizzle/migrations/0028_marco_botanical_quota.sql`) = copia `import-4c96b2c/` = `8b625dae612756a027d05355dfb314f51492b5e23e3551d5eb8ffc59f45f9b37`; `cmp` identico.
2. **Prenotazione AI unica:** 2026-11-30 16:57:06 UTC, operazione `sheet`, inviata, esito `ok`, modello richiesto/riportato `google/gemini-3-flash-preview`, token 2084 in / 973 out / 3057 totali (riservati 13840). Successiva al rilascio 0026 (15:43 UTC) e alla ricevuta 0027 (16:18 UTC): corrisponde al test reale Yucca del 30/11. Target = bozza editoriale esistente.
3. **Impatto quota:** fuori dalla finestra mensile/giornaliera di dicembre, quindi non conta nei contatori attuali. Con 0028 resta nel pool legacy (`botanical=false`); quota botanica iniziale 0/0. Unico effetto: `product_generations=1` impedisce una nuova `sheet` sulla stessa bozza; un collaudo su bozza diversa non è toccato.
4. **Recupero DB:** backup giornaliero previsto dalla piattaforma (esistenza dichiarata, non osservata dall'agente); accessibilità solo da More → Database → Manage → Backups (non leggibile dall'agente); ripristino **mai verificato**; rollback SQL non distruttivo `ROLLBACK-QUOTA-BOTANICA.sql` presente.
5. **Blocco residuo:** conferma del titolare del timestamp UTC dell'ultimo backup nella pagina Backups (o accettazione esplicita del solo rollback SQL).

Nessuna migrazione, deploy, Publish, Gemini, Shopify; codice, quote e permessi invariati.
