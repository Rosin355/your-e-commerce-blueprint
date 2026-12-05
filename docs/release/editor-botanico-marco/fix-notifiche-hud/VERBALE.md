# Fix notifiche, HUD ricerca e permessi titolare — 5 dicembre 2026

**Esito: PARTIAL** — fix e grant verificati; collaudo personale non completato.

## Causa e correzione
- `notifyOperation` applicava `toast.promise` a ogni `marco_costs`, incluse apertura, reload, polling 60 secondi e pagine CSV. L'avviso titolare e il pannello avevano percorsi separati. Ora letture automatiche error-only e query condivisa per utente/giorno/pagina; solo Aggiorna esplicito emette un successo. Nessuna AI da lettura consumi.
- `list_products` non era tra le attività Island. Ora mostra «Ricerca prodotti in corso…» durante la richiesta effettiva; debounce esistente 350 ms, signal trasmesso al trasporto, query per identità e filtri, retry lista disabilitato, cancellazioni senza errori/toast. Dettaglio/fonte usano lo stesso schema; nessun secondo Toaster né ritardo simulato nel prodotto.
- Titolare aveva 17 chiavi senza le sei botaniche. La RPC consentiva prima scrittura botanica solo all'editor indicato nella policy V1: aggiungere chiavi da solo non bastava. Migrazione `0033_owner_botanical_six_fields` aggiunge sei chiavi al solo titolare e ramo nominativo Admin del predicato; nessuna modifica AI V1, quote o altri grant.

## Preflight / rilettura
Sessione `--self` identificò il titolare, confrontato con Auth confermato e ruoli DB Admin+Editor. Marco Editor senza Admin/tech_admin. Al successivo rinnovo la sessione non era acquisibile: nessun account creato, nessuna impersonazione.
RPC md5 `65dbc32660d11383fff955705f3184e2` → `e128c5e43154ee9bcad2438f74452ece` riletto. Titolare 17→23 chiavi; Marco 28 e capability invariati. Migrazioni registrate 34. Budget md5 `a26e021b349e16cf7f8b920d1bb0e20b` identico, ledger AI 4, bozze 6, versioni 17 invariati.
Registry reale dei sei campi visibile/editabile, custom namespace e chiavi corrispondenti; Curiosità manuale. Capability calcolate offline e RPC in banco locale PASS, non equivalenti a `get_product` autenticato live. Browser personale dei sei campi non eseguito.

## Test
- Node 34/34 PASS: capability sei campi, altri negati, prima scrittura, versioni, policy catalogo e costi.
- PostgreSQL effimero senza TCP: sei prime scritture titolare/Marco, altri negati, version conflict, JSON invalido, budget/grant Marco invariati e rollback non distruttivo PASS. Nessuna scrittura DB operativa del test.
- Browser sintetico 1280 e 390 px PASS: caricamento/reload silenziosi, singola lettura condivisa, Aggiorna una ricevuta, chiusura senza ricomparsa, errori visibili, debounce una richiesta, cancellazione e risultati fuori ordine, Island scompare, nessun risultato, errore senza retry, nessun overflow. Intercettati i soli trasporti, nessuna chiamata AI o mutazione; warning ref del banco preview e HTTP 500 deliberati non dichiarati errori runtime risolti.
- Compilazione automatica build OK; nessun build/typecheck manuale.

## Rilascio e ripristino
Baseline `e18b3f0`, frontend pubblico verificato prima `index-DPXfc3X1.js`. Fix iniziale salvato in `fdb72df`. Publish frontend dopo test autorizzato; bundle finale da rileggere. **Nessun deploy Edge**, product-admin-ai non distribuita.
Publish richiesto con tool dopo commit **`6ab944e`** (documentazione, test e migrazione); risposta «Publishing is scheduled». Dodici letture pubbliche successive mostrano ancora **`index-DPXfc3X1.js`**: nuovo bundle **NON ANCORA ATTESTATO**, propagazione in corso. Non dichiarare pubblicato un asset ricavato solo da sorgenti locali. Il tool include anche le ultime modifiche documentali del turno.
Rilettura successiva: **Publish verificato**, `onlinegarden.it` serve **`index-Bz0gXnwG.js`**; chunk `ProductsPage-BxPWk1Bm.js`, `MarcoDraftsPage-Cq2fMtih.js` e `adminApi-ag9Ou4CS.js` disponibili, quest'ultimo contiene il nuovo messaggio ricerca e il controllo `explicit`. Documentazione intermedia `faf5d1d`; nessun collaudo personale aggiuntivo né scrittura applicativa.
Snapshot e SQL compensativo preparati prima dell'applicazione, testati: [snapshot](SNAPSHOT.md), [rollback](rollback.sql). Nuova autorizzazione necessaria per eseguire rollback. Ripristino selettivo frontend: solo MarcoCosts, useAdminData, adminApi, operationFeedback e ProductsPage dalla baseline; non ripristinare l'intero progetto. Nessun valore o storico viene cancellato dal rollback SQL.

Zero chiamate Gemini/AI e zero scritture Shopify; nessuna compilazione Yucca, ordine o pubblicazione commerciale. Storefront/archivio/configurazioni/segreti invariati. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.