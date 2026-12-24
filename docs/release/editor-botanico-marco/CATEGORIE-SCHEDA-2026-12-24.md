# Categorie editoriali nella scheda botanica · 24 dicembre 2026

**CATEGORIES_EDGE_LIVE · FRONTEND_PREVIEW_READY · UAT_AUTH_PENDING.** Stato di consegna invariato: `PENDING_CLIENT_ACCEPTANCE`, SAL 57,75%.

## Problema

Nella gestione avanzata di un prodotto esistente, «Operazioni su Shopify → Categorie editoriali» mostrava «Si è verificato un problema. Riprova tra qualche istante» e la conferma restava spenta. Riprodotto in produzione il 24 dicembre, in sola lettura.

## Diagnosi

### Causa confermata

- Il registro della funzione riporta per `get_catalog_collections` un errore interno non tipizzato: un'eccezione generica, non un rifiuto di permesso né di validazione. Permessi, grant, prodotto e mapping sono quindi stati superati; mapping assente, collezioni oltre il limite o stato incompleto avrebbero prodotto un errore di validazione con testo proprio.
- Nel codice, quell'azione leggeva il prodotto con lo snapshot completo delle operazioni commerciali: prezzi, inventario, media, pubblicazione sul canale e profilo di spedizione di ogni variante, nessuno dei quali serve alle categorie. Qualsiasi errore del provider in quella lettura usciva senza conversione e il browser mostrava il messaggio generico.
- Lo stesso snapshot serviva anche alla preparazione dell'approvazione e alla scrittura: anche con una lettura riuscita, la conferma sarebbe dipesa dagli stessi dati estranei.
- Le versioni API erano miste: elenco ammesso e `ruleSet` su 2026-01, lettura del prodotto e mutazioni su 2026-10, dove `ruleSet` e le mutazioni di aggiunta/rimozione sono deprecate dal modello a sorgenti introdotto nella 2026-07.

### Ipotesi non verificata

- La richiesta rifiutata dal provider è con ogni probabilità il profilo di spedizione delle varianti: è lo stesso rifiuto già osservato e corretto per l'anteprima dei canali e per foto e formati. Il registro non conserva il testo dell'errore e non era disponibile una sessione dell'Editor per ripetere la lettura, quindi il campo esatto resta un'ipotesi. La correzione non dipende da questa ipotesi: la lettura delle categorie non chiede più alcun dato estraneo.
- Non è stato possibile verificare con una chiamata reale la lettura corretta né un salvataggio.

## Correzione

- Flusso dedicato alle categorie, isolato da prezzo, inventario e logistica, con una sola versione API per elenco, lettura, scrittura e rilettura.
- Associazioni del prodotto lette su tutte le pagine; selezione accettata solo per ID dell'elenco verificato dal server; rimozioni limitate alle collezioni editoriali ammesse; rilettura finale confrontata con lo stato atteso completo.
- Nessuna modifica implicita: senza differenze non parte alcuna scrittura.
- Errori tipizzati e comprensibili; dopo una scrittura parziale il messaggio chiede di riconciliare e non di riprovare.
- Riquadro **Categorie** nella scheda botanica e nella scheda prodotto semplice; la gestione avanzata riusa lo stesso riquadro.
- Origine storica e categorie interne non sono toccate: il riquadro tratta solo le collezioni manuali di Shopify.

## File

- Nuovi: `supabase/functions/_shared/admin-catalog-categories.ts`, `src/adminv2/components/EditorialCategories.tsx`, `src/adminv2/lib/editorialCategories.ts`, `scripts/tests/admin-catalog-categories.test.ts`, `scripts/tests/editorial-categories.test.ts`.
- Modificati: `supabase/functions/_shared/admin-catalog-commerce.ts`, `src/adminv2/components/CatalogActions.tsx`, `src/adminv2/components/MarcoProductWorkspace.tsx`, `src/adminv2/pages/ProductDetailPage.tsx`.
- Documenti: `docs/PROJECT_STATUS.md`, `docs/editor-step1/GUIDA-MARCO.md`, `DESIGNER.md`, `DEVELOPER.md`, questo verbale.

## Verifiche

- Server, provider sintetico chiuso: 7 test su lettura leggera e paginata, elenco ammesso, errori tipizzati, aggiunta e rimozione con conservazione delle altre associazioni, sedici protezioni senza alcuna mutazione, esito incerto, snapshot di approvazione.
- Logica del riquadro: 4 test su precompilazione, riepilogo, annullamento e ricerca.
- Regressione: 57 test Deno dei moduli di catalogo collegati superati; suite Node con gli stessi esiti della base, a parte il nuovo file che richiede Deno come gli altri della stessa famiglia.
- Controllo dei tipi della funzione e compilazione del frontend superati.
- Browser con risposte sintetiche, 1280 e 390 px: errore con «Riprova», stato corrente, ricerca, riepilogo, annulla, conferma separata con invio dei soli ID ammessi, nessuna chiamata di salvataggio testi, riquadro unico in scheda semplice e gestione avanzata.
- Dopo la distribuzione: preflight riuscito; lettura e scrittura delle categorie senza sessione respinte con 401.

## Distribuzione

- `product-admin-api`, sola funzione distribuita, 24 dicembre 2026 alle 19:50 UTC. È l'unica funzione che importa i moduli modificati.
- Il frontend pubblicato resta compatibile: la risposta conserva gli stessi campi e ne aggiunge uno.
- Nessun Publish del frontend, nessuna migrazione, nessuna modifica di permessi, grant, flag, segreti, dati o prodotti Shopify. Nessuna generazione AI.

## Limiti

- Lettura reale e salvataggio reale non collaudati: servono la sessione dell'Editor e, per il salvataggio, una conferma esplicita su un prodotto scelto dal titolare.
- Il riquadro nella scheda sarà visibile solo dopo il Publish del frontend; fino ad allora la gestione avanzata pubblicata usa la funzione corretta con la vecchia interfaccia.
- Il flusso resta sul contratto precedente al modello a sorgenti di Shopify; le collezioni create con le nuove funzioni non compaiono nell'elenco ammesso e non vengono toccate.
- Il riquadro compare se l'account ha la capacità categorie, il prodotto è collegato e verificato su Shopify e non è una variante.

## Ripristino

Ridistribuire `product-admin-api` dalla revisione precedente a questo intervento; il frontend non pubblicato non richiede azioni.
