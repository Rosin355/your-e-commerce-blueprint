# Admin V4 — correzione prioritaria del salvataggio e invio Shopify

## 17 dicembre 2026 · P0 · Autonomia Editor e sincronizzazione Shopify

**MARCO_SHOPIFY_SYNC_LIVE · disponibilità verificata.** Il titolare ha segnalato un pulsante assente o disabilitato e ha poi confermato che Marco può revisionare e sincronizzare. Non è stato possibile attribuire con certezza la causa iniziale a una condizione della sua sessione. Nessuna modifica applicativa necessaria dopo il riscontro. Il controllo della disponibilità non certifica l’invio del prodotto.

- **Versione** · HEAD Lovable e ramo collegato [`9f3ca62`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/9f3ca6211e62f1f4195d82caa5cb6f0c27610024). API del rilascio `9f6a3a2` invariata. Nessun nuovo Publish, deploy, migrazione, richiesta a consumo, accesso con credenziali di Marco o generazione Gemini.
- **Identità** · Riscontro delle impronte nominative e della corrispondenza tra Editor e policy operativa. Entrambi gli account attivi, titolare Admin ed Editor con 25 chiavi, Marco Editor con 30. Entrambi dispongono di `edit` e `sync`. Nessun ruolo aggiunto. La regola generale per gli amministratori è affiancata dal controllo specifico su grant e campo per l’Editor. L’approvazione del comando è legata all’operatore. La RPC delle ricevute accetta il grant nominativo con ruolo Editor e chiave autorizzata.
- **Verifica reale in lettura** · [Gaura Lindheimeri Siskiyou · OG_111433](https://onlinegarden.it/admin/products/472eb9de-14dc-4163-99f2-068c98397159), GID `gid://shopify/Product/15836777742676`. Alle 12:04 CET risultava in revisione 5 con 19 testi e nessun avviso di fonte. Impronta del documento corrente uguale a quella della versione 5 e invariata rispetto all’apertura dell’incidente. Sei salvataggi manuali completati da Marco, approvati e in `pending_publish` per colori, fioritura, messa a dimora, potatura e titolo SEO. Nessuna richiesta `sync_field` registrata per le modifiche odierne al momento del controllo. Nessun dato prodotto inviato dal tecnico.
- **Interfaccia** · Con la sessione autorizzata del titolare è stato aperto il riepilogo V4 con identità verificata e 16 campi idonei, inclusi i due colori. Chiusura con zero campi selezionati. Nessun invio o avanzamento della revisione. Il browser di Marco non è stato controllato direttamente.
- **Verifica per profilo** · Esecuzione locale delle funzioni di policy e serializzazione della versione pubblicata sui grant e sulle definizioni reali per prodotto variabile, usando la disponibilità del confronto osservata sul prodotto. Tutti i 16 campi risultano modificabili, pubblicabili e sincronizzabili da entrambi. SKU, prezzi, quantità, ID Shopify, formati, galleria e azioni di archiviazione esclusi da `sync_field`. Nessun ampliamento di altre capability.
- **Prove isolate** · 6 su 6 superate con Playwright e servizi simulati. Verificati passaggi di revisione e approvazione Editor, dieci riletture, invio di entrambi i colori, proposte aperte, profilo senza sincronizzazione e avvisi irrisolti. La prova con proposte aperte riproduce un blocco previsto, senza dimostrare che fosse quello osservato da Marco.
- **Ripristino** · Solo documentazione. Nessuna azione infrastrutturale da annullare. Se il sintomo ricompare, raccogliere vista, messaggio del pulsante, revisione e orario prima di ricaricare. Conservare le modifiche locali e verificare eventuali ricevute prima di ripetere un invio.

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

## 16 dicembre 2026 · Rifinitura Admin V4 in produzione

Il titolare ha approvato la rifinitura. Lovable ha pubblicato [`8ca62a16807abcba5bc264f2624419d87e9c2b55`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/8ca62a16807abcba5bc264f2624419d87e9c2b55) su [Online Garden](https://onlinegarden.it/admin/products) il 16 dicembre 2026. La cronologia mostra **Pubblicato** per la revisione approvata e il pannello del dominio indica **Il tuo sito web è aggiornato**. Deployment `1f1e75b2-1442-5bc8-ab48-b4bbd70e0e20`.

**ADMIN_V4_SYNC_PROGRESS_LIVE · ADMIN_V4_VISUAL_STATES_LIVE · ADMIN_V4_AI_PREPARATION_LIVE**

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**. L’accettazione operativa finale di Marco resta aperta.

Alle 11:33:31 UTC la homepage e `/admin/products` restituivano HTTP 200 con `index-BN31myH-.js` al posto di `index-Cc9HQR3b.js`. Nel modulo pubblico `admin-operational-core-Cl0_r7Nj.js` sono presenti l’avanzamento Shopify, le fasi di lavoro e la selezione delle informazioni consigliate.

La verifica del rilascio ha riguardato la SHA, lo stato in Lovable e i file distribuiti. I 103 test già superati in anteprima restano il riferimento. Nessuna nuova esecuzione dei test, generazione Gemini, richiesta a pagamento all’agente Lovable o scrittura Shopify. Nessun deploy Edge né modifica a database, autorizzazioni, quote o storefront. Il backend C.2 e il flusso di sincronizzazione restano quelli approvati.

Il pannello di pubblicazione segnala due avvisi di sicurezza e il database alla dimensione minima. Nessun intervento su questi elementi durante il rilascio.

### Rollback

Per il ripristino del frontend fare riferimento alla precedente produzione [`0c8c8c9beb09a902dfcb3c7b9b665234ce2e90d0`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/0c8c8c9beb09a902dfcb3c7b9b665234ce2e90d0), deployment `9928b4ce-1914-5e83-bd77-715fbfaba106`. Per ritirare solo la rifinitura e conservare l’hotfix di salvataggio, il riferimento è [`d31229e`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/d31229e94f0952c849ac16fdfe4e1fd79a1a6467). Qualsiasi ripristino richiede autorizzazione separata. Il ripristino selettivo descritto sotto riguarda il codice in preview. Il passaggio in produzione richiederebbe un ulteriore Publish autorizzato.

## Storico del 16 dicembre · Rifinitura in anteprima

**ADMIN_V4_SYNC_PROGRESS_READY · ADMIN_V4_VISUAL_STATES_READY · ADMIN_V4_AI_PREPARATION_READY**

- Base della preview [`d31229e94f0952c849ac16fdfe4e1fd79a1a6467`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/d31229e94f0952c849ac16fdfe4e1fd79a1a6467).
- Ramo `codex/ripresa-admin-marco-20261214` con [codice e fixture `3784f018e895013f2036d2923ce68bb0295dfc8e`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/3784f018e895013f2036d2923ce68bb0295dfc8e).
- Ramo collegato `codex/navbar-categorie-footer` con [`8ca62a16807abcba5bc264f2624419d87e9c2b55`](https://github.com/Rosin355/your-e-commerce-blueprint/commit/8ca62a16807abcba5bc264f2624419d87e9c2b55), figlio diretto della base. Lovable indica `completed`. Git e Lovable concordano sugli otto file sotto `src/adminv2`. Albero Admin comune `40727278b6d5db38e17892b4f9f5640e89da823f`.
- Nessun Publish, deploy Edge o messaggio a pagamento. C.2 `marco-validator-v2-c2-rc1-20261214`, prompt, modello, quote, permessi, database, storefront e checkout invariati.

### Avanzamento e arresto

`ProductReview` congela chiavi e nomi alla conferma. La percentuale è la parte intera di 100 × verificati / selezionati. Un campo avanza solo dopo la ricevuta positiva e la rilettura prevista dal flusso esistente. `ShopifyProgress` mostra preparazione, attesa, eventuale salvataggio interno, sincronizzazione, rilettura ed esito. Durante gli invii multipli il pannello sostituisce le notifiche ripetute. I controlli delle ricevute e le notifiche singole restano attivi. Primo errore, arresto senza tentativi automatici. Nessun timer governa la percentuale.

### Prove con API simulate

- Typecheck e build di produzione completati. Vite segnala bundle oltre 500 kB. ESLint mirato sugli otto file applicativi con zero errori e tre avvisi in `MarcoBotanicalEditor.tsx` su Fast Refresh e dipendenze degli effetti.
- 76/76 test Node con rete disabilitata. Suite `marco-v4`, `marco-catalog-transfer`, `admin-v2-field-editing`, `admin-client-safe-sync` e `admin-missing-field-create`.
- 27/27 prove Chromium in `scripts/browser/marco-v4.spec.ts`. Dieci riletture trattenute e rilasciate una alla volta, da zero a dieci spunte. Ricevuta senza riscontro, valori discordanti, primo esito incerto, doppio clic, conflitti, hash, GID, permessi, invio singolo, calendario e percorso manuale. Nessuna chiamata Gemini reale o scrittura Shopify.
- Hydrangea, priorità del nome strutturato, titolo ambiguo, selezione e deselezione, conservazione degli appunti, righe duplicate o troppo lunghe, riconferma e generazione simulata per scheda e singolo campo. Tastiera e assenza di overflow nelle viste provate a 390, 768, 1280 e 1440 px. [Schermate](ADMIN-V4-AI-PRODUCT-WORKSPACE.md).
- Il riscontro del titolare sui dieci campi documentato in `a8ae9bf` precede questa rifinitura. Il collaudo delle modifiche usa esclusivamente fixture. Resta **PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**.

**Ripristino selettivo.** Sul ramo di preview annullare il solo commit `8ca62a16807abcba5bc264f2624419d87e9c2b55` con `git revert`, riconciliando eventuali modifiche successive. Verificare che il delta riguardi solo gli otto file Admin e sincronizzare tramite GitHub. Nessun reset, intervento Shopify o ripristino del backend.

16 dicembre 2026 · **ADMIN_V4_SAVE_FIX_READY · ADMIN_V4_UNIFIED_SHOPIFY_SYNC_READY** · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.

## Storico · Hotfix iniziale in anteprima

- Produzione di riferimento `0c8c8c9beb09a902dfcb3c7b9b665234ce2e90d0`. Al momento della verifica iniziale onlinegarden.it serviva `index-Cc9HQR3b.js`. Backend C.2 e validatore invariati.
- [Codice e fixture](https://github.com/Rosin355/your-e-commerce-blueprint/commit/892f6121af98dd5c9df7d9b16a02c5a832b7061c) su `codex/ripresa-admin-marco-20261214`. Test in `scripts/browser/marco-v4.spec.ts` e `scripts/tests/marco-v4.test.ts`.
- [Delta preview](https://github.com/Rosin355/your-e-commerce-blueprint/commit/d31229e94f0952c849ac16fdfe4e1fd79a1a6467) su `codex/navbar-categorie-footer`. Lovable ha completato la sincronizzazione di `d31229e94f0952c849ac16fdfe4e1fd79a1a6467`, figlio diretto della produzione. Git e Lovable confermano sette file sotto `src/adminv2`. Test e documenti restano sul ramo dedicato.
- Nessun Publish, deploy Edge, intervento sul database, richiesta a pagamento all’agente Lovable, generazione Gemini o scrittura Shopify. La verifica del candidato usa API simulate. Nessun collaudo operativo sulle schede reali.

## Comportamento verificato

**Salvataggio.** `MarcoBotanicalEditor.tsx` confronta la copia con il documento confermato da `marco_save`. Una risposta in conflitto lascia la copia modificabile e protetta. Gli avvisi distinguono modifiche editoriali, modifiche del catalogo, proposte temporanee e operazioni in corso. I dati vuoti non causano un falso avviso di perdita. Il browser gestisce il testo nativo di `beforeunload`. `FieldCard.tsx` riconosce il ripristino dei mesi iniziali.

**Riepilogo.** `ProductDetailPage.tsx` e `MarcoProductWorkspace.tsx` uniscono i campi salvati e autorizzati del catalogo alla proiezione della revisione persistita tramite `lib/marcoSync.ts`. Le proposte di sessione non sono sorgenti del trasferimento. I valori manuali già in attesa di invio hanno precedenza sulla proiezione concorrente. I mesi provengono esclusivamente dal catalogo. Non si inviano cancellazioni. Le destinazioni provengono dal server.

**Conferma.** `ProductReview.tsx` riusa `marco_open`, `marco_save` e il flusso `prepare_catalog_approval` → `update_field` ove necessario → `sync_field`, con approvazione server per ciascun comando. La selezione parte vuota. Se la scheda non è pronta, l’operatore deve confermare la revisione complessiva e il passaggio a pronta. L’invio dei soli campi catalogo non effettua transizioni. Prima delle scritture si controllano identità, GID, revisione, versioni, destinazioni e hash di riferimento.

**Ricevute.** `lib/adminApi.ts` attende la rilettura richiesta dal riepilogo prima di notificare il successo. L’invio è sequenziale. Al primo errore si arresta e distingue i campi verificati, quelli non aggiornati e gli esiti incerti. I passaggi già completati possono restare salvati in Admin. Nessun nuovo tentativo automatico.

## Controlli del 16 dicembre

| Controllo | Esito |
|---|---|
| Typecheck e build Vite sulla base pubblicata con il delta Admin | Superati. Avvisi non bloccanti su classi Tailwind e dimensioni dei bundle |
| Node con rete disabilitata | 72/72. Proiezioni, tipi, campi protetti, grant, mesi equivalenti e creazione con versione zero |
| Deno senza rete | 6/6 sul contratto del workspace |
| Playwright locale | 50/50. Admin, Editor, archivio, storico, trasferimento precedente, PDP e scheda V4 a 390, 768, 1280 e 1440 px |

Le fixture riproducono il caso Chamaedorea con 18 accettate, 5 mancanti e una proposta da verificare, e Rosa con revisione 3 pronta. Verificati anche la selezione parziale, il doppio clic, il cambio di GID, hash o revisione, la risposta incompleta e la discordanza tra ricevuta e rilettura. La sincronizzazione effettiva su un negozio reale resta fuori dal collaudo.

## Ripristino selettivo

In caso di ritiro, verificare la HEAD del ramo Lovable e invertire solo `d31229e`, preservando eventuali commit successivi. Non occorre ripristinare dati o funzioni. L’anteprima resta separata dalla produzione fino all’approvazione.

## Registrazione iniziale del 15 dicembre 2026

## Segnalazioni del titolare

- Chamaedorea Elegans, SKU OG_147243, ID interno 120a7bef-8d69-4348-b119-206b2ad9525b: dopo Salva bozza compare ancora "Uscire senza salvare le modifiche?". Screenshot: 18 proposte accettate, 5 dati mancanti, una proposta da verificare.
- Rosa Maizner Fastnacht, SKU OG_999567: revisione 3 pronta per sincronizzazione, ma pulsante Aggiorna Shopify disabilitato. Il titolare riferisce che una sincronizzazione del calendario stagionale è arrivata al sito.
- Requisito: completare la revisione e l'invio dalla stessa pagina V4, senza tornare all'editor catalogo e senza ripetere l'approvazione campo per campo.

## Evidenze dal codice pubblicato 0c8c8c9

- MarcoBotanicalEditor.tsx: il salvataggio azzera dirty, ma leave e beforeunload considerano anche pending/hasPending e workspace.editing. Proposte temporanee non equivalgono a modifiche persistite non salvate.
- MarcoProductWorkspace.tsx: changed include dirty e openKeys; il pulsante principale dipende anche da c.syncCount, c.editing e c.canSync. In stato ready il trasferimento viene mostrato separatamente in fondo alla pagina.
- ProductDetailPage.tsx: syncCount conta i campi catalogo già approvati e salvati, non i campi della revisione botanica approvata; prepared e working sono stati locali distinti.
- MarcoCatalogTransfer.tsx e ProductReview.tsx: preparazione manuale e salvataggio/sync sono ancora operazioni separate. Occorre orchestrare i contratti esistenti, senza bypassare approvazioni o autorizzazioni.

## Criteri del hotfix

1. Salva bozza aggiorna lo snapshot persistito e lo stato dirty per le modifiche effettivamente confermate dal server. Se restano proposte temporanee non salvate, avviso specifico sul loro possibile scarto, non un falso avviso sui testi già salvati. Chiusura esplicita di proposte vuote; nessuna cancellazione silenziosa dei testi esistenti.
2. Una revisione pronta con contenuti mappabili abilita Aggiorna Shopify se autorizzata. La stessa schermata presenta un riepilogo unico, confronto valori/destinazioni, selezione esplicita e una sola conferma finale; orchestrare salvataggio, transizioni consentite, proiezione e trasferimento senza nuova navigazione o nuova approvazione individuale. Nessuna approvazione implicita di informazioni non revisionate.
3. Preservare mapping, versioni, baseline hash, GID, grant, conflitti, dati commerciali, avvisi irrisolti, tipologie e contenuti già sincronizzati. Escludere campi senza variazioni, mancanti, rifiutati, protetti o non autorizzati. Gestire gli esiti parziali e rilettura prima di retry; non dichiarare atomicità se il backend invia per campo.
4. Aggiornare stato e ricevute dopo successo; non mostrare "Il prodotto non è pubblicato" per prodotti Shopify attivi quando si salva solo una bozza editoriale.
5. Test automatici mirati con fixture; non modificare le schede reali, non effettuare nuove chiamate AI, non fare scritture Shopify di prova. Preservare frontend pubblico e C.2. Aggiornare guida Marco, designer, PROJECT_STATUS e verbale V4 al completamento.

La registrazione iniziale del 15 dicembre descriveva i difetti prima della correzione. Per l’esito fa fede il verbale del 16 dicembre.

## 16 dicembre 2026 — Riscontro operativo del titolare e rifiniture UX richieste

Il titolare riferisce che la sincronizzazione funziona. Gli screenshot mostrano la ricevuta "Prodotto aggiornato su Shopify · Campi sincronizzati e verificati: 10" con le destinazioni editoriali: descrizione estesa, descrizione breve, punti di forza, caratteristiche principali, altri punti utili, informazioni di cura, come prendersene cura, conosci meglio la tua pianta, specifiche rapide, origini e habitat. Il prodotto associato alla ricevuta non è identificabile dagli screenshot. È evidenza del riscontro operativo riferito dal titolare, non di una nuova lettura indipendente di Shopify, di tutti i mapping o dell'accettazione formale di Marco. Non dedurre il Publish o la revisione live dalla sola ricevuta.

### Richiesta iniziale di rifinitura UX · storico

- Avanzamento della sincronizzazione multipla: totale immutabile dei campi selezionati da inviare, percentuale basata sulle riletture Shopify confermate, stati per campo in attesa/in corso/verificato/non aggiornato/esito incerto, preparazione e riconciliazione distinte. Mai simulare progressi o dichiarare 100% prima della verifica di tutti i campi. Un solo riepilogo di avanzamento al posto di notifiche ripetute; successo, esiti parziali e collegamento PDP. Preservare protezione doppio invio, ricevute, versioni, hash e gestione errori.
- Riepiloghi e sezioni: mantenere design system V4; icone e stati accessibili corrispondenti a dati effettivi (da compilare, da revisionare, salvato, da sincronizzare, sincronizzato). Distinguere bozza salvata da invio Shopify e da accettazione editoriale; nessun tick di verifica su un mero campo non vuoto.
- Preparazione AI: screenshot Hydrangea Paniculata Mega Mindy, SKU OG_118838, mostra CTA bloccata per nome botanico mancante e pannello Nome, appunti e fonti chiuso. Nel candidato d31229e, evidenceError e Sources di MarcoProductWorkspace richiedono nome e appunti; selezione e aggiunta delle fonti sono azioni distinte. Rendere esplicito il percorso: usa nome botanico esistente quando disponibile; in mancanza, suggerimento modificabile non verificato o input manuale in primo piano. Proporre descrizione breve ed estesa e altri dati pertinenti insieme, con una sola conferma consapevole del loro riuso, senza preselezionare dati controversi né equiparare catalogo a fonte indipendente. Deduplicare e rispettare i limiti esistenti, preservare appunti e fonti già confermati. Nessuna chiamata AI in preparazione. Riutilizzare le protezioni e i contratti esistenti.
- Perimetro: rifinitura frontend Admin V4, nessuna riscrittura del motore C.2 o del flusso di sync, nessun intervento sul filtro Colore o sul refactoring differito. Aggiornare guida Marco, designer, PROJECT_STATUS e verbale al completamento. Nessuna nuova generazione, scrittura Shopify o pubblicazione nell'ambito della registrazione.

Richiesta implementata e pubblicata il 16 dicembre con `8ca62a1`. PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.
