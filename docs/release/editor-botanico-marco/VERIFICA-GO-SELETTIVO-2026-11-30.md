# Verifica indipendente pre-release — Editor botanico Marco (30 novembre 2026)

**Riferimento:** PR #83, candidato `e49f512c0a20304925e57db619db9b4de4677e56`, prompt `online-garden-marco@1`. Letture in sola lettura dal database **Lovable Cloud del portale Online Garden**, senza modifiche operative o chiamate AI.

## Evidenza sullo stato live

- **Nuova migrazione non applicata:** `information_schema.tables` non contiene alcuna tabella `public.marco_editor_%`. `to_regclass('public.marco_editor_drafts')`, `to_regclass('public.marco_editor_budget')` e `to_regprocedure('public.marco_editor_save(uuid,uuid,uuid,integer,jsonb,text,text)')` restituiscono null.
- **Dipendenza presente:** `public.reserve_confirmed_ai_request(p_actor uuid,p_request_key uuid,p_field_key text,p_context_hash text,p_action text)` esiste.
- **Schema prodotti compatibile da verificare nei test runtime:** `public.products.id` tipo UUID, `is_active` boolean, `entity_type` text. Il codice `marco_editor_save` punta a `public.products(id)`.
- **Archivio storico integro al momento della lettura:** `5.450` clienti, `857` con acquisti, `952` acquisti storici aggregati; nessuna scrittura effettuata per questa verifica.
- Il progetto Lovable ha come ultimo commit sorgente `e49f512` ed e' marcato `is_published=true`, **ma questi due campi NON provano che il nuovo bundle V3 sia stato pubblicato**. Il verbale del candidato dice esplicitamente che migrazione/Edge/Publish non sono stati eseguiti. Verificare sempre manifest e asset effettivamente serviti dal sito.

## Rischio maggiore del merge

La PR #83 e' **Draft**, `mergeable=true` sul proprio ramo base `codex/ai-product-editor-v2-20261127`, **non su `main`**. Confronto `main...e49f512`: `diverged`, **75 commit ahead e 117 behind**. **NON fare merge integrale su main ne' sincronizzare il ramo direttamente con Lovable senza una selezione/riconciliazione del delta**. Conservare particolarmente le correzioni dell'archivio clienti, menu Admin, checkout, Storefront, DNS e redirect.

## Rilascio separato e condizioni

**GO consigliato solo per rollout controllato della funzionalita' con AI bloccata (budget=0), dopo preflight compatibilita'; NO-GO a nuove chiamate AI, batch di 800 prodotti, sincronizzazioni Shopify e approvazione definitiva senza collaudo personale.**

1. Registrare baseline effettiva del frontend pubblico e la versione recuperabile della sola Edge `product-admin-ai`; preservare codice live successivo al fork.
2. Confermare che ledger migrazioni sia allineato e che `0026_marco_editor_workspace_budget.sql` sia applicabile **una sola volta** al DB corretto senza DROP / overwrite. Validare che tutte le funzioni RPC, le tabelle private, RLS e ACL risultino attive; confermare `day_calls=0`, `month_calls=0`.
3. Distribuire **solo** `product-admin-ai` col grafo shared corretto; attivare `MARCO_EDITOR_ENABLED=true` e frontend `VITE_MARCO_EDITOR_ENABLED=true` con build selettiva sull'ultima revisione Lovable live.
4. Provare con account autentici e dati **non commerciali** lettura, modifica e riapertura di una bozza; verificare che la quota zero impedisca qualsiasi chiamata AI del **nuovo** percorso. Non chiamare Gemini, non inviare prodotti a Shopify e non modificare l'archivio storico.
5. Una volta verificato tutto, pubblicare il **solo delta Admin** preservando gli asset pubblici; assicurare controllo di regressione sulle aree pubbliche e `/admin/clienti-storici`.
6. Le quote del pilota di 12 prodotti/18 chiamate richiedono un distinto consenso esplicito, *dopo* misura dei costi e verifica di eventuali addebiti; l'attuale massimo output `2000` token e' un possibile fattore di troncamento per 20 sezioni. **Questa quota non prova protezione globale del vecchio percorso AI:** identificare e separare eventuali chiamate al vecchio editor.

## Esito e rollback

**PENDING_CLIENT_ACCEPTANCE.** Punto 5 non concluso in produzione; la PR #78 sui metafield rimane indipendente e non va attivata durante il collaudo di questo editor. In caso di regressioni, disattivare flag e ripristinare separatamente il frontend/Edge precedente preservando tabelle, documenti salvati e ledger di utilizzo; nessun revert globale.

Questa nota rappresenta una **revisione preparatoria in sola lettura**, non un'attestazione di release o di ripristinabilita' totale.
