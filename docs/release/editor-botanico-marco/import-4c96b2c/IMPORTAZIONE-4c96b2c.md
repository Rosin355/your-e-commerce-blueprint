# Importazione controllata del candidato 4c96b2c

- Sorgente: `Rosin355/your-e-commerce-blueprint` @ `4c96b2ce42a5f5c23dfe5d2609bdeb49ae8bf7d6`, delta da `cf134f8` (punto comune `d31c881`; 44 file).
- Verifica: impronta Git di ogni file importato confrontata con quella del candidato su GitHub.
- Identici al candidato: 39 file applicativi, di test e di documentazione.
- Differenti per scelta (fusione che preserva Lovable): `docs/PROJECT_STATUS.md` (sezioni del candidato aggiunte in testa alle note di Lovable) e `scripts/tests/marco-botanical.test.ts` (12 righe locali di `afd71f4/cf134f8` conservate).
- **Non importati in `drizzle/migrations/`:** `0028_marco_botanical_quota.sql`, `meta/0028_snapshot.json`, `meta/_journal.json`. In Lovable quella cartella si scrive solo applicando la migrazione, che non è autorizzata. Le copie identiche sono qui, a titolo di riferimento e mai eseguite: SHA-256 `8b625dae…9f45f9b37`, `790134ec…6938`, `0996feb6…04f6`.
- Controlli: typecheck PASS, build PASS, `deno check product-admin-ai` PASS, test Deno offline 12/12 PASS senza permesso di rete.
- Produzione invariata: nessuna migrazione, nessun deploy, nessun Publish, nessuna chiamata Gemini, nessuna modifica a Shopify, quote o permessi. Prompt predefinito B (`MARCO_EDITOR_PROMPT` non impostato).
- Stato del rilascio: BLOCKED finché il titolare non autorizza l'applicazione della 0028 tramite lo strumento di migrazione di Lovable.

PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.
