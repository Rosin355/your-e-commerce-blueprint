# Import selettivo proposte SEO — candidato e612aca

- Candidato: `Rosin355/your-e-commerce-blueprint` @ `e612acaadd8ddb1273e9f0b4ea7669ea6a364a78` (parent `31254e8` = base Lovable).
- Import: 10 file, contenuto identico byte per byte al candidato. Nessuna migrazione, nessun file in `drizzle/`.
- Test offline (rete negata): Node 118/118 pertinenti PASS; Deno `marco-workspace` e `marco-botanical` PASS; `deno check product-admin-ai` PASS; build frontend OK.
- Compatibilità: Edge legge `includeSeo` solo se `=== true` e senza target; Edge live ignora il campo (nuovo Admin + vecchia Edge = nessuna proposta SEO, nessun errore). Vecchio Admin + nuova Edge: invariato. 20 sezioni preservate; SEO manuale modificata solo con «Accetta campo».
- Nota comportamentale: l'intento `ready` confronta ora l'intero documento (più restrittivo).
- Invariati: limite 2.000 token, quote, migrazioni 0028/0029, bozza bce01e5a, produzione (nessun deploy/Publish/Gemini/Shopify).
- Rilascio (richiede nuova autorizzazione): 1) deploy solo `product-admin-ai`; 2) Publish frontend.
- Rollback: Publish precedente; Edge da sorgente `31254e8` (`git restore --source=31254e8` sui 4 file Edge) e redeploy.

Stato: PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.
