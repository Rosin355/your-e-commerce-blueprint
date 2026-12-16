# Admin Marco V4 · AI Product Workspace

## 16 dicembre 2026 · Rifinitura Admin V4 in produzione

Il titolare ha approvato la rifinitura. Lovable ha pubblicato [`8ca62a16807abcba5bc264f2624419d87e9c2b55`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/8ca62a16807abcba5bc264f2624419d87e9c2b55) su [Online Garden](https://onlinegarden.it/admin/products) il 16 dicembre 2026. La cronologia mostra **Pubblicato** per la revisione approvata e il pannello del dominio indica **Il tuo sito web è aggiornato**. Deployment `1f1e75b2-1442-5bc8-ab48-b4bbd70e0e20`.

**ADMIN_V4_SYNC_PROGRESS_LIVE · ADMIN_V4_VISUAL_STATES_LIVE · ADMIN_V4_AI_PREPARATION_LIVE**

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**. L’accettazione operativa finale di Marco resta aperta.

Alle 11:33:31 UTC la homepage e `/admin/products` restituivano HTTP 200 con `index-BN31myH-.js` al posto di `index-Cc9HQR3b.js`. Nel modulo pubblico `admin-operational-core-Cl0_r7Nj.js` sono presenti l’avanzamento Shopify, le fasi di lavoro e la selezione delle informazioni consigliate.

Per il ripristino del frontend fare riferimento alla precedente produzione [`0c8c8c9beb09a902dfcb3c7b9b665234ce2e90d0`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/0c8c8c9beb09a902dfcb3c7b9b665234ce2e90d0), deployment `9928b4ce-1914-5e83-bd77-715fbfaba106`. Per ritirare solo la rifinitura e conservare l’hotfix di salvataggio, il riferimento è [`d31229e`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/d31229e94f0952c849ac16fdfe4e1fd79a1a6467). Qualsiasi ripristino richiede autorizzazione separata.

[Sorgenti e test `3784f01`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/3784f018e895013f2036d2923ce68bb0295dfc8e) · [Preview `8ca62a1`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/8ca62a16807abcba5bc264f2624419d87e9c2b55) · **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

### Schermate del collaudo precedente al rilascio

Schermate Playwright locali con lo stesso codice Admin della preview, catalogo simulato e rete esterna bloccata. La scheda Hydrangea riproduce il problema del nome mancante. La rosa è un esempio per il test di sincronizzazione. Le immagini non attestano un nuovo invio del titolare.

| Vista | 390 px | 768 px | 1280 px | 1440 px |
|---|---|---|---|---|
| Informazioni e fonti | [390](v4/ux-2026-12-16/informazioni-390.png) | [768](v4/ux-2026-12-16/informazioni-768.png) | [1280](v4/ux-2026-12-16/informazioni-1280.png) | [1440](v4/ux-2026-12-16/informazioni-1440.png) |
| Sezioni e fasi | [390](v4/ux-2026-12-16/sezioni-390.png) | [768](v4/ux-2026-12-16/sezioni-768.png) | [1280](v4/ux-2026-12-16/sezioni-1280.png) | [1440](v4/ux-2026-12-16/sezioni-1440.png) |
| Rilettura al 40% | [390](v4/ux-2026-12-16/avanzamento-390.png) | [768](v4/ux-2026-12-16/avanzamento-768.png) | [1280](v4/ux-2026-12-16/avanzamento-1280.png) | [1440](v4/ux-2026-12-16/avanzamento-1440.png) |
| Ricevuta al 100% | [390](v4/ux-2026-12-16/ricevuta-390.png) | [768](v4/ux-2026-12-16/ricevuta-768.png) | [1280](v4/ux-2026-12-16/ricevuta-1280.png) | [1440](v4/ux-2026-12-16/ricevuta-1440.png) |

[Interruzione dopo un campo verificato su tre](v4/ux-2026-12-16/parziale-1280.png) · [Guida operativa](../../editor-step1/GUIDA-MARCO.md) · [Verbale tecnico](HOTFIX-V4-SALVATAGGIO-SYNC-2026-12-15.md)

La conferma importa solo fonti selezionate fra quelle autorizzate. La scelta rapida richiede descrizioni approvate, allineate alla lettura Shopify e senza origine AI. I dati strutturati hanno precedenza sul titolo. Il suggerimento da titolo usa un insieme prudente di nomi riconosciuti. In caso di dubbio si compila a mano. Il confronto delle righe importate usa le etichette conservate negli appunti. Il testo libero resta sotto il controllo di Marco. Restano i limiti di 12.000 caratteri e di 64 righe elaborate da 12 a 500 caratteri. Confermare le informazioni non invoca il modello.

### Stato e accettazione

Il progresso riguarda la selezione corrente. L’operatore può inviare un sottoinsieme e vedere il 100% per quel gruppo pur avendo altre differenze da sincronizzare. La fase generale tiene conto dei campi ancora idonei. L’accettazione dell’interfaccia da parte di Marco resta aperta.

## Storico del 16 dicembre · Candidato in preview

La [correzione di salvataggio e sincronizzazione](HOTFIX-V4-SALVATAGGIO-SYNC-2026-12-15.md) è stata integrata in preview con `d31229e` e pubblicata con `8ca62a1`. Il flusso principale prosegue direttamente da **Salva bozza** ad **Aggiorna Shopify**. Le transizioni richieste dalla revisione sono confermate esplicitamente nel riepilogo. La scheda rimane aperta e mostra l’esito di ogni campo. Il percorso di preparazione singola resta disponibile. Il verbale seguente descrive la produzione precedente `0c8c8c9`.

## Stato di rilascio del 15 dicembre

| Componente | Esito | Riscontro |
|---|---|---|
| ADMIN_V4_LIVE | Confermato | Lovable mostra **Pubblicato** sulla revisione `0c8c8c9`. Nuovo bundle su entrambi i domini |
| EDGE_C2_LIVE | Confermato | Lovable Cloud ha confermato il marker C.2 su `product-admin-ai` il 15 dicembre 2026 alle 12:01:38 UTC |
| READY_FOR_OPERATIONAL_USE | Confermato sul piano infrastrutturale | Frontend V4 e backend C.2 in produzione sulla stessa revisione |
| PENDING_CLIENT_ACCEPTANCE | Aperto | Accettazione finale di Marco ancora da acquisire. SAL 57,75% |
| AI su singolo campo e scheda completa | Interfaccia pubblicata | Prove offline su 20 campi botanici e 4 SEO per la scheda completa. Nessuna generazione reale durante il rilascio |
| Mappatura Shopify | Interfaccia pubblicata | Il PASS del titolare riguarda solo `custom.short_intro` nella versione precedente |

## Versioni e perimetro

- GitHub `codex/ripresa-admin-marco-20261214` dalla base `6bd7947cf5f8af589372d5a89139cb6e3b09f479`. Implementazione `59160efa719c7394cac53f6c2101b35c70bec23b`, correzione formato `2ae24dc59bec15e49f12dc4d8f76edcb5717f09d`.
- [Lovable](https://lovable.dev/projects/95cad199-55fd-4870-9d5c-a2653edf88f5) su `codex/navbar-categorie-footer`. Integrazione selettiva `c0b0f434d6cf10c280f742f870f94161345c8d98` e correzione `9595698347000c359208985acb018c9544e3c602`. Verifiche Git e Lovable sul delta, otto file Admin. Albero `src/adminv2` identico al candidato. Test e documenti sul ramo di sviluppo.
- Dopo l’autorizzazione esplicita, alle 12:20:59 italiane risultavano zero generazioni aperte o attive. Il push diretto ha prodotto [`0c8c8c9beb09a902dfcb3c7b9b665234ce2e90d0`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/0c8c8c9beb09a902dfcb3c7b9b665234ce2e90d0). Lovable ha acquisito la stessa revisione con stato `completed`. Prima del Publish sono stati confrontati i delta Git e Lovable rispetto a `9595698`. I soli cinque file modificati coincidono con il [pacchetto C.2](ADMIN-UX-AI-V3.md#pacchetto-edge-e-ripristino) di `1216b338ec00950968b24d63b9c0ca40672edefd`.
- Sotto `supabase/functions/` sono cambiati `_shared/admin-ai-evidence.ts`, `_shared/marco-sheet.ts`, `product-admin-ai/index.ts`, `product-admin-ai/marco-sheet.ts` e `product-admin-ai/marco-workspace.ts`. Nessun altro delta. Gli alberi Git `src` e `public` coincidono con la V4 approvata, rispettivamente `65f6347120168f444cb9fedac40b058a41a41ac2` e `33aa54e6a0394b7e9da6494e64e032fb88892b10`. Configurazioni e lock invariati.
- Un solo Publish, deployment `9928b4ce-1914-5e83-bd77-715fbfaba106`. La cronologia Lovable mostra **Pubblicato** per «Integra i cinque file di product-admin-ai C.2 RC1 preservando Admin V4» del 15 dicembre alle 12:21. [Online Garden](https://onlinegarden.it) e [dominio Lovable](https://ecom-blueprint-gen.lovable.app) servono `index-Cc9HQR3b.js` con `ProductDetailPage-DEbk53Ku.js` e `admin-operational-core-Cv5pv_UH.js`. Rilevate su entrambi le diciture «Migliora tutta la scheda con AI» e «Chiudi proposte vuote». Il precedente bundle V3 era `index-QGcQKjn_.js`.
- Nessun intervento su database, segreti, autenticazione, ruoli, grant, RLS, quote, DNS, checkout o configurazione Shopify. Nessuna ripetizione del collaudo manuale.

## Uso e confini dei dati

Dall’elenco prodotti e dall’archivio si apre la scheda unificata degli articoli ordinari idonei. Restano compatibili i collegamenti espliciti `?botanica=1`, `?gestione=1`, `?catalogo=1`, i trasferimenti con revisione e le bozze private di prodotti nuovi. Profili senza permesso, varianti e prodotti tecnici mantengono i percorsi esistenti.

L’intestazione usa il prodotto identificato e i dati di catalogo autorizzati. Nove gruppi raccolgono descrizione breve, estesa, caratteristiche, specifiche, cura, calendario, origini, FAQ e SEO. La modifica diretta del catalogo resta distinta dal documento botanico versionato. Vedi la [guida per Marco](../../editor-step1/GUIDA-MARCO.md) e la [matrice dei campi](MAPPING-AI-SHOPIFY.md).

L’operatore può integrare gli appunti con i dati già presenti, selezionando quelli verificati. Identità e concessioni limitano le letture. Gli appunti del vivaio, i testi di catalogo e le proposte del modello hanno origini distinte. I dati catalogo sono candidati alla conferma. Nessuna ricerca automatica o conferma implicita di fatti commerciali. Il [file autorizzato Woodbridge](c2/appunti-woodbridge.txt) si usa localmente con controllo SHA-256, ID, SKU, GID e nome botanico. Non è incorporato nel bundle pubblico. La versione con fonti aggiuntive rimane esclusa.

Una generazione completa utilizza una sola azione `marco_generate` con SEO. Una rigenerazione specifica un solo `target` botanico. Il blocco delle richieste concorrenti conserva gli altri campi e gli errori non provocano ripetizioni automatiche. Sono distinti riscontri, decisioni dell’operatore e testo modificato. Selezione multipla inizialmente vuota, limitata a proposte inalterate con riscontro, senza avvisi e con fonti. Tossicità esclusa dalla selezione multipla. Le decisioni aperte restano nella sessione. Le proposte accettate conservano originale, riferimenti e avvisi. Le risoluzioni richiedono motivazione.

Il salvataggio botanico usa `marco_save` con versione attesa. Revisione e stato pronto richiedono conferme distinte. Il trasferimento rilegge la versione pronta, prepara solo i campi scelti e mantiene manuali i mesi. L’invio è separato dal salvataggio interno. Apre il confronto tra destinazioni e valori, richiede spunte esplicite e un’unica conferma finale. La procedura esistente rilegge versione, identità, permessi e hash per ciascun campo. Gli invii multipli sono sequenziali. In caso di esito incerto controllare le ricevute già prodotte e rileggere i campi prima di decidere come procedere.

## Riscontro del titolare e prova in preview

**PASS del titolare il 15 dicembre 2026** sul percorso Admin → Shopify → PDP per `custom.short_intro` del prodotto Hibiscus syriacus ‘Woodbridge’, `OG_124436-02`, `gid://shopify/Product/15357626253652`. La conferma è precedente alla distribuzione della V4. Il riscontro favorevole di Marco sulla soluzione AI non equivale ad accettazione della V4.

[Preview autenticata del prodotto](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/admin/products/295f278c-e74f-4305-a35b-e3f7aa259146). Verificati immagine da 800 px, titolo, nome botanico, SKU, stato Shopify, revisione 2, versione 1 recuperabile, dieci dati di catalogo, nove sezioni, ritorno dall’archivio sullo stesso ID e nessuno sforamento a 1608 px. Nessun clic di generazione o scrittura. Il pannello segnala una stima parziale dei costi storici. Dopo la propagazione di `9595698`, la testata della preview autenticata mostra «Vaso 24 cm» accanto allo SKU, ricavato dalla riga Diametro vaso. Riscontro in Chrome su Woodbridge a 390, 768, 1280 e 1440 px, nove sezioni presenti e zero pixel di overflow orizzontale in tutti i casi.

## Prove e schermate

- Typecheck e build Vite superati sia sul ramo di sviluppo sia sulla composizione del frontend con sorgenti backend precedenti. Avvisi non bloccanti relativi a Browserslist, classi ambigue e dimensioni dei chunk.
- 104/104 test Node con rete disabilitata su contratto, contesto, selezione, autorizzazioni, serializzazione, mapping e casi senza permessi. 7/7 test Deno a rete negata sul workspace e sul contratto AI.
- 38/38 Playwright nelle suite `marco-v4`, `marco-botanico`, `workflow-guided`, `marco-ordinario` e `pdp-description`. Fixture isolate. Confermati controlli tastiera e larghezza, proposta singola, conservazione delle altre proposte, selezione e rifiuto, salvataggio, storico, trasferimento, riepilogo senza selezione iniziale e arresto prima dell’invio. Verificati i percorsi precedenti e la lettura delle descrizioni pubbliche.
- Le immagini sono acquisizioni locali con dati sintetici per evitare di includere informazioni personali negli allegati. [390 px](v4/workspace-390.png) · [768 px](v4/workspace-768.png) · [1280 px](v4/workspace-1280.png) · [1440 px](v4/workspace-1440.png).

## Backend e consumi

**Conferma di Lovable Cloud del 15 dicembre 2026, ore 12:01:38 UTC**. La funzione `product-admin-ai` della revisione `0c8c8c9beb09a902dfcb3c7b9b665234ce2e90d0` ha restituito HTTP 200 con `X-Admin-AI-Version: marco-validator-v2-c2-rc1-20261214`. Il rilascio infrastrutturale è completo. La conferma riguarda la versione distribuita. L’accettazione finale di Marco resta separata.

**Cronologia del 15 dicembre**. Nella verifica precedente delle 11:29:06 UTC, dopo il Publish, `OPTIONS` restituiva ancora HTTP 200 con `X-Admin-AI-Version: marco-botanical-e49f512-20261130-zero-budget` anche senza cache. Il [monitor Cloud](https://lovable.dev/projects/95cad199-55fd-4870-9d5c-a2653edf88f5?view=more&subview=edge-functions) indicava la funzione attiva con ultimo aggiornamento dieci giorni prima. Il blocco è stato chiuso con la successiva conferma di C.2.

Limite di output invariato a 2.000 token. Stima precedente per 24 chiavi di circa 1.158 token nel caso ordinario e 2.175 nel caso esteso, con possibile troncamento. Restano i controlli sulle risposte incomplete senza ripetizioni automatiche. Nessuna generazione Gemini, richiesta a pagamento all’agente Lovable o scrittura Shopify durante il rilascio.

## Ripristino

Il titolare ha autorizzato il normale automatismo GitHub/Lovable anche in caso di ridistribuzione di funzioni invariate e ha accettato il rischio residuo sul bundle Edge precedente. Un ripristino esatto del runtime non è garantito.

- Frontend precedente V3 `59d7096d7ea13cc4195a3e6b2246fc446eb5779e`, deployment `e565535c-5373-5a57-88fc-456a32f6eada`. Solo su autorizzazione, rileggere la HEAD e invertire selettivamente `9595698` e poi `c0b0f43`, conservando il backend e gli eventuali aggiornamenti successivi. Controllare il delta prima del Publish.
- Per ritirare i soli sorgenti Edge, previa autorizzazione invertire esclusivamente il delta dei cinque file di `0c8c8c9` rispetto a `9595698`. Verificare sempre il marker del runtime dopo l’eventuale ridistribuzione. Nessun ripristino eseguito.
